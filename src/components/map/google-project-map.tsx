"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Layers, MapPinOff, Maximize, Minus, Plus } from "lucide-react";
import { categoryStyles } from "../category-index";
import { Summary } from "../explorer/project-card";
import { hasPosition, type Project } from "@/lib/explorer/locations";
import { frameSites, groupSites, type Site } from "@/lib/maps/viewport";

async function loadMaps(apiKey: string) {
  if (typeof window.google?.maps?.importLibrary === "function") {
    return Promise.all([google.maps.importLibrary("maps"), google.maps.importLibrary("marker")]);
  }
  const { setOptions, importLibrary } = await import("@googlemaps/js-api-loader");
  setOptions({ key: apiKey, v: "weekly", region: "NG" });
  return Promise.all([importLibrary("maps"), importLibrary("marker")]);
}

let libraries: ReturnType<typeof loadMaps> | undefined;

type Props = {
  apiKey: string;
  mapId: string;
  locations: Site[];
  selected?: Project;
  select: (id: string) => void;
  close: () => void;
  details: (id: string) => void;
  showList: () => void;
};

export function GoogleProjectMap({
  apiKey,
  mapId,
  locations,
  selected,
  select,
  close,
  details,
  showList,
}: Props) {
  const canvas = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map>();
  const [zoom, setZoom] = useState(0);
  const [satellite, setSatellite] = useState(false);
  const [error, setError] = useState("");
  const [slow, setSlow] = useState(false);
  const firstPoint = useEffectEvent(() => locations[0]?.position);
  const hasSites = locations.length > 0;
  const [started, setStarted] = useState(false);
  const waiting = !started && !hasSites;

  useEffect(() => {
    const container = canvas.current;
    if (!container || !apiKey || waiting || error) return;

    let disposed = false;
    let loading = false;
    let timer: number;
    let idle: google.maps.MapsEventListener | undefined;
    let tiles: google.maps.MapsEventListener | undefined;
    const browser = window as Window & { gm_authFailure?: () => void };
    const previous = browser.gm_authFailure;
    browser.gm_authFailure = () => setError("Google Maps could not authorize this website.");
    const observer = new ResizeObserver(async () => {
      // Avoid a map load for a hidden mobile list or a direct link to a detail.
      if (disposed || loading || !container.clientWidth || !container.clientHeight) return;
      loading = true;
      observer.disconnect();
      setStarted(true);
      // Let a slow connection recover without discarding the map or making a second request.
      timer = window.setTimeout(() => setSlow(true), 12000);
      try {
        libraries ??= loadMaps(apiKey);
        const [{ Map }] = await libraries;
        if (disposed) return;
        const instance = new Map(container, {
          mapId,
          center: firstPoint(),
          zoom: 15,
          disableDefaultUI: true,
          gestureHandling: "cooperative",
          clickableIcons: false,
          tilt: 0,
        });
        idle = instance.addListener("idle", () => setZoom(instance.getZoom() ?? 0));
        tiles = instance.addListener("tilesloaded", () => {
          window.clearTimeout(timer);
          setSlow(false);
        });
        setMap(instance);
      } catch {
        if (!disposed) setError("Check the network connection and try again.");
      }
    });
    observer.observe(container);
    return () => {
      disposed = true;
      observer.disconnect();
      window.clearTimeout(timer);
      idle?.remove();
      tiles?.remove();
      browser.gm_authFailure = previous;
      container.replaceChildren();
    };
  }, [apiKey, mapId, waiting, error]);

  // A selection or result change should frame the map once. A view toggle must not reset a user's pan.
  const siteIds = locations.map((site) => site.id).join("/");
  const frame = useEffectEvent((map: google.maps.Map) => {
    if (selected && hasPosition(selected)) frameSites(map, [selected]);
    else frameSites(map, locations);
  });
  useEffect(() => {
    const container = canvas.current;
    if (!map || !container || !siteIds || error) return;
    if (container.clientWidth && container.clientHeight) {
      frame(map);
      return;
    }
    // fitBounds is a no-op while a mobile list or detail hides the canvas.
    const observer = new ResizeObserver(() => {
      if (container.clientWidth && container.clientHeight) {
        observer.disconnect();
        frame(map);
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map, siteIds, selected?.id, error]);

  const unavailable = error || (!apiKey ? "A restricted Maps browser key is required." : "");
  const projection = map?.getProjection();
  const groups =
    projection && zoom ? groupSites(locations, zoom, (p) => projection.fromLatLngToPoint(p)) : [];

  return (
    <section className="preview-map live-map" aria-label="Project map">
      <div className="google-canvas" ref={canvas} hidden={Boolean(unavailable) || !hasSites} />
      {unavailable || !hasSites ? (
        <div className="map-unavailable" role="status">
          <MapPinOff size={32} aria-hidden />
          <strong>{!hasSites ? "No mapped locations" : "Google Maps unavailable"}</strong>
          <p>
            {hasSites ? unavailable : "These records have no coordinates."} You can still browse the
            list.
          </p>
          <button type="button" className="text-link show-list" onClick={showList}>
            View list
          </button>
          {error && (
            <button type="button" className="text-link" onClick={() => window.location.reload()}>
              Retry map
            </button>
          )}
        </div>
      ) : !map || !zoom ? (
        <div className="map-loading" role="status">
          {slow ? (
            <>
              <strong>Google Maps is still loading</strong>
              <p>Browse the list while the map connects.</p>
              <button type="button" className="text-link show-list" onClick={showList}>
                View list
              </button>
              <button type="button" className="text-link" onClick={() => window.location.reload()}>
                Retry map
              </button>
            </>
          ) : (
            "Loading Google Maps…"
          )}
        </div>
      ) : (
        <>
          {groups.map((group) => (
            <SiteMarker
              key={group.map((site) => site.id).join("/")}
              map={map}
              group={group}
              selected={group.some((site) => site === selected)}
              onSelect={() => (group.length > 1 ? frameSites(map, group) : select(group[0].id))}
            />
          ))}
          {selected && (
            <div className="map-selection">
              <Summary project={selected} close={close} onDetails={() => details(selected.id)} />
            </div>
          )}
          <button
            className="layer-toggle map-tool"
            type="button"
            aria-pressed={satellite}
            onClick={() => {
              map.setMapTypeId(satellite ? "roadmap" : "satellite");
              setSatellite(!satellite);
            }}
          >
            <Layers size={17} aria-hidden /> {satellite ? "Road map" : "Satellite"}
          </button>
          <div className="map-zoom">
            <button
              className="map-tool"
              type="button"
              aria-label="Reset map view"
              onClick={() => {
                if (selected) close();
                else frameSites(map, locations);
              }}
            >
              <Maximize size={18} aria-hidden />
            </button>
            <div>
              <button
                className="map-tool"
                type="button"
                aria-label="Zoom in"
                onClick={() => map.setZoom(zoom + 1)}
              >
                <Plus size={21} aria-hidden />
              </button>
              <button
                className="map-tool"
                type="button"
                aria-label="Zoom out"
                onClick={() => map.setZoom(zoom - 1)}
              >
                <Minus size={21} aria-hidden />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function SiteMarker({
  map,
  group,
  selected,
  onSelect,
}: {
  map: google.maps.Map;
  group: Site[];
  selected: boolean;
  onSelect: () => void;
}) {
  const [host] = useState(() => document.createElement("div"));
  const first = group[0];
  const cluster = group.length > 1;
  const { Icon } = categoryStyles[first.category];
  const activate = useEffectEvent(onSelect);
  const title = cluster ? `Zoom to ${group.length} locations` : `Select ${first.title} on map`;
  const lat = group.reduce((sum, site) => sum + site.position.lat, 0) / group.length;
  const lng = group.reduce((sum, site) => sum + site.position.lng, 0) / group.length;
  useEffect(() => {
    const marker = new google.maps.marker.AdvancedMarkerElement({
      map,
      position: { lat, lng },
      title,
      gmpClickable: true,
      zIndex: selected ? 2 : 1,
    });
    marker.append(host);
    const click = () => activate();
    marker.addEventListener("gmp-click", click);
    return () => {
      marker.removeEventListener("gmp-click", click);
      marker.map = null;
      host.remove();
    };
  }, [host, lat, lng, title, map, selected]);
  return createPortal(
    <div
      className={cluster ? "site-group" : "map-pin site-pin"}
      data-category={first.category}
      data-selected={selected}
      aria-hidden
    >
      {cluster ? (
        group.length
      ) : (
        <span>
          <Icon size={19} />
        </span>
      )}
    </div>,
    host,
  );
}
