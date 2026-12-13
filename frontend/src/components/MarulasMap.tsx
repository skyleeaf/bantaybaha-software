import { Fragment, useEffect } from "react";
import { LatLngBounds } from "leaflet";
import { MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { formatDepth } from "../lib/format";
import { SEVERITY_VIVID } from "../lib/flood";
import { parseGeometry, sectionsBounds } from "../lib/geo";
import type { RoadSection } from "../lib/types";

function FitBounds({ sections }: { sections: RoadSection[] }) {
  const map = useMap();
  useEffect(() => {
    const points = sectionsBounds(sections);
    if (points.length === 0) return;
    const bounds = new LatLngBounds(points);
    map.fitBounds(bounds.pad(0.35), { animate: false });
  }, [map, sections]);
  return null;
}

interface Props {
  sections: RoadSection[];
  onSelect?: (section: RoadSection) => void;
  heightClassName?: string;
}

export function MarulasMap({ sections, onSelect, heightClassName = "h-[460px]" }: Props) {
  return (
    <div className={`relative isolate overflow-hidden rounded-[6px] border border-line-strong ${heightClassName}`}>
      <p className="sr-only">
        Map of Road Sections A and B in Barangay Marulas. The colored lines show
        simulated MMDA passability: green below 15 centimeters, amber from 15 to 40
        centimeters, red above 40 centimeters, and gray while unavailable.
      </p>
      <MapContainer
        center={[14.6782, 120.9795]}
        zoom={15}
        scrollWheelZoom
        className="h-full w-full"
        attributionControl
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <FitBounds sections={sections} />
        {sections.map((section) => {
          const positions = parseGeometry(section.geometry_json);
          if (positions.length < 2) return null;
          const colour =
            SEVERITY_VIVID[section.passability.color] ?? SEVERITY_VIVID.gray;
          return (
            <Fragment key={section.road_section_id}>
              <Polyline
                positions={positions}
                interactive={false}
                pathOptions={{
                  color: "#fbfaf6",
                  weight: 13,
                  opacity: 0.95,
                  lineCap: "round",
                  interactive: false,
                }}
              />
              <Polyline
                positions={positions}
                pathOptions={{
                  color: colour,
                  weight: 7,
                  opacity: 1,
                  lineCap: "round",
                }}
                eventHandlers={{
                  click: () => onSelect?.(section),
                  mouseover: (event) => event.target.setStyle({ weight: 9 }),
                  mouseout: (event) => event.target.setStyle({ weight: 7 }),
                }}
              >
                <Tooltip permanent direction="center" className="road-label">
                  <strong>{section.code}</strong>
                  {" · "}
                  {formatDepth(section.current_depth_cm)} cm
                </Tooltip>
              </Polyline>
            </Fragment>
          );
        })}
      </MapContainer>

      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-[500] max-w-[calc(100%-1.5rem)] rounded-[4px] border border-line bg-surface/95 px-3 py-2 sm:inset-x-auto sm:left-3">
        <p className="eyebrow mb-1.5">MMDA passability</p>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px] text-ink-soft sm:flex sm:flex-wrap sm:text-[11px]">
          {[
            ["green", "< 15 cm"],
            ["amber", "15–40 cm"],
            ["red", "> 40 cm"],
            ["gray", "Unavailable"],
          ].map(([colour, label]) => (
            <li key={colour} className="flex items-center gap-1.5">
              <span
                className="h-2 w-4 rounded-[1px]"
                style={{
                  background: SEVERITY_VIVID[colour as keyof typeof SEVERITY_VIVID],
                  boxShadow: "0 0 0 1.5px var(--color-surface)",
                }}
                aria-hidden="true"
              />
              <span className="font-mono">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
