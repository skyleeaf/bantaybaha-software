import type { RoadSection } from "../lib/types";

export type LatLng = [number, number];

/** GeoJSON stores [longitude, latitude]; Leaflet wants [latitude, longitude]. */
export function parseGeometry(geometryJson: string): LatLng[] {
  try {
    const geometry = JSON.parse(geometryJson) as {
      type?: string;
      coordinates?: unknown;
    };
    if (geometry.type !== "LineString" || !Array.isArray(geometry.coordinates)) {
      return [];
    }
    return geometry.coordinates
      .filter(
        (pair): pair is [number, number] =>
          Array.isArray(pair) &&
          pair.length >= 2 &&
          typeof pair[0] === "number" &&
          typeof pair[1] === "number",
      )
      .map(([longitude, latitude]) => [latitude, longitude]);
  } catch {
    return [];
  }
}

export function sectionsBounds(sections: RoadSection[]): LatLng[] {
  return sections.flatMap((section) => parseGeometry(section.geometry_json));
}
