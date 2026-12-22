import type { Point, ReviewLocation } from "../explorer/locations";

export type Site = ReviewLocation & { position: Point };

export function frameSites(map: google.maps.Map, sites: Site[]) {
  if (!sites.length) return;
  if (sites.length === 1) {
    map.setCenter(sites[0].position);
    // Leave room for nearby pins below the layer control on shorter maps.
    map.setZoom(map.getDiv().clientHeight < 500 ? 17 : 18);
    return;
  }
  const lats = sites.map((site) => site.position.lat);
  const lngs = sites.map((site) => site.position.lng);
  map.fitBounds(
    {
      north: Math.max(...lats),
      south: Math.min(...lats),
      east: Math.max(...lngs),
      west: Math.min(...lngs),
    },
    { top: 90, right: 70, bottom: 68, left: 48 },
  );
}

// Markers occupy about 48 CSS pixels. Google world points double in size at each zoom.
export function groupSites(
  sites: Site[],
  zoom: number,
  project: (point: Point) => { x: number; y: number } | null,
) {
  const groups: Site[][] = [];
  for (const site of sites) {
    const point = project(site.position);
    const group =
      point &&
      groups.find(([first]) => {
        const anchor = project(first.position);
        return anchor && Math.hypot(point.x - anchor.x, point.y - anchor.y) * 2 ** zoom < 52;
      });
    if (group) group.push(site);
    else groups.push([site]);
  }
  return groups;
}
