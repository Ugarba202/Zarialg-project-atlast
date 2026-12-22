import { findCategory, type CategoryId } from "../categories";
import type { Project } from "./locations";

export const statuses = ["Planned", "Ongoing", "Completed", "Unknown"] as const;
export type Status = (typeof statuses)[number];

// This collection belongs only to the UI preview. No coordinates, paths or project evidence.
export type Example = {
  id: string;
  title: string;
  category: CategoryId;
  status: Status;
};

export const examples: Example[] = [
  { id: "classroom-a", title: "Classroom project A", category: "education", status: "Ongoing" },
  { id: "school-b", title: "School project B", category: "education", status: "Completed" },
  { id: "learning-c", title: "Learning centre C", category: "education", status: "Planned" },
  { id: "water-a", title: "Water project A", category: "water", status: "Completed" },
  { id: "clinic-a", title: "Health centre A", category: "healthcare", status: "Ongoing" },
  { id: "energy-a", title: "Solar project A", category: "energy", status: "Planned" },
  { id: "road-a", title: "Road project A", category: "roads", status: "Unknown" },
  { id: "bridge-a", title: "Bridge project A", category: "bridges", status: "Ongoing" },
  { id: "inclusion-a", title: "Accessibility project A", category: "inclusion", status: "Planned" },
  { id: "skills-a", title: "Skills centre A", category: "skills", status: "Unknown" },
];

type Params = Pick<URLSearchParams, "get">;

export function previewState(params: Params, records: Project[] = examples) {
  const category = findCategory(params.get("category"));
  const status = statuses.find((item) => item === params.get("status"));
  const query = (params.get("q") ?? "").slice(0, 100);
  const search = query.trim().toLowerCase();
  const matches = records.filter(
    (example) =>
      (!category || example.category === category.id) &&
      (!status || example.status === status) &&
      example.title.toLowerCase().includes(search),
  );
  const id = params.get("selected");
  // Start on the first card as in the design. An explicit close stays closed.
  const selected =
    id === null && records === examples ? matches[0] : matches.find((item) => item.id === id);
  const list = params.get("view") === "list";
  const detail = params.get("details") === "1" && selected;
  return { category, status, query, matches, selected, list, detail };
}

export type Change = Partial<
  Record<"category" | "status" | "q" | "selected" | "view" | "details", string | null>
>;

export function previewUrl(current: string, changes: Change) {
  const params = new URLSearchParams(current);
  for (const [key, value] of Object.entries(changes)) {
    if (value == null || value === "") params.delete(key);
    else params.set(key, value);
  }
  const search = params.toString();
  return search ? "/explore?" + search : "/explore";
}
