import { findCategory } from "../categories";
import type { Example } from "./preview";

export type Photo = { src: string; alt: string; caption: string };
export type Point = { lat: number; lng: number };
export type ReviewLocation = Example & {
  position: Point | null;
  photos: Photo[];
};
export type Project = Example | ReviewLocation;
export type MapConfig = {
  apiKey: string;
  mapId: string;
  locations: ReviewLocation[];
};

export function isLocation(project: Project): project is ReviewLocation {
  return "position" in project;
}

export function hasPosition(project: Project): project is ReviewLocation & { position: Point } {
  return isLocation(project) && project.position !== null;
}

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

function point(geometry: unknown): Point | null {
  if (geometry == null) return null;
  if (!object(geometry) || geometry.type !== "Point" || !Array.isArray(geometry.coordinates)) {
    throw new Error("Expected a GeoJSON point");
  }
  const [lng, lat] = geometry.coordinates;
  if (
    geometry.coordinates.length !== 2 ||
    !Number.isFinite(lng) ||
    Math.abs(lng) > 180 ||
    !Number.isFinite(lat) ||
    Math.abs(lat) > 90
  )
    throw new Error("Invalid coordinates");
  return { lat, lng };
}

function approvedPhotos(value: unknown, id: string): Photo[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const folder = `/projects/${id}/`;
    if (
      !object(item) ||
      item.approved !== true ||
      !text(item.alt, 200) ||
      !text(item.caption, 300) ||
      !text(item.src, 240) ||
      !item.src.startsWith(folder) ||
      !/^[a-zA-Z0-9_-]+\.(jpe?g|webp|png|avif)$/i.test(item.src.slice(folder.length))
    )
      return [];
    return [{ src: item.src, alt: item.alt, caption: item.caption }];
  });
}

// Only the fields used for local review cross the server/client boundary.
export function parseLocations(input: string): ReviewLocation[] {
  const items: unknown = JSON.parse(input);
  if (!Array.isArray(items)) throw new Error("Expected a list of locations");
  const ids = new Set<string>();
  return items.map((item) => {
    if (
      !object(item) ||
      !text(item.id, 80) ||
      !/^[a-z0-9-]+$/.test(item.id) ||
      ids.has(item.id) ||
      !text(item.title, 150) ||
      typeof item.category !== "string"
    ) {
      throw new Error("Invalid location record");
    }
    const category = findCategory(item.category);
    if (!category) throw new Error("Unknown location category");
    ids.add(item.id);
    return {
      id: item.id,
      title: item.title.trim(),
      category: category.id,
      status: "Unknown",
      position: point(item.geometry),
      photos: approvedPhotos(item.photos, item.id),
    };
  });
}
