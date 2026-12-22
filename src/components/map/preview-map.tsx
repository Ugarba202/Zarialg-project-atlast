import { useLayoutEffect, useRef, useState } from "react";
import { Layers, Maximize, Minus, Plus } from "lucide-react";
import type { Example } from "@/lib/explorer/preview";
import { Summary } from "../explorer/project-card";
import { categoryStyles } from "../category-index";

// Screen positions on the fictional diagram only. They must never be sent to a map provider.
const slots: Record<string, [number, number]> = {
  "classroom-a": [39, 53],
  "school-b": [72, 34],
  "learning-c": [62, 72],
  "water-a": [16, 30],
  "clinic-a": [77, 55],
  "energy-a": [27, 83],
  "road-a": [52, 20],
  "bridge-a": [13, 62],
  "inclusion-a": [43, 71],
  "skills-a": [70, 89],
};

type Props = {
  projects: Example[];
  selected?: Example;
  select: (id: string) => void;
  details: (id: string) => void;
  close: () => void;
};

export function PreviewMap({ projects, selected, select, details, close }: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [layers, setLayers] = useState(false);
  const [x, y] = selected ? slots[selected.id] : [50, 50];

  useLayoutEffect(() => {
    const view = viewport.current;
    if (!view) return;
    const focusPoint = () => {
      view.scrollTo(
        (x / 100) * view.scrollWidth - view.clientWidth / 2,
        (y / 100) * view.scrollHeight - view.clientHeight * 0.58,
      );
    };
    const observer = new ResizeObserver(focusPoint);
    observer.observe(view);
    focusPoint();
    return () => observer.disconnect();
  }, [x, y, zoom]);

  return (
    <section className="preview-map" aria-label="Fictional map preview">
      <div ref={viewport} className="map-viewport">
        <div className="map-paper" style={{ width: `${100 * zoom}%`, height: `${100 * zoom}%` }}>
          {projects.map((project) => {
            const [left, top] = slots[project.id];
            const { Icon } = categoryStyles[project.category];
            return (
              <button
                type="button"
                key={project.id}
                className="map-pin"
                style={{ left: `${left}%`, top: `${top}%` }}
                data-category={project.category}
                aria-pressed={project === selected}
                aria-label={`Select ${project.title} on diagram`}
                onClick={() => select(project.id)}
              >
                <span>
                  <Icon size={20} aria-hidden />
                </span>
              </button>
            );
          })}
          {selected && (
            <div
              className="map-popup"
              data-below={y < 44}
              style={{
                left: `clamp(144px, ${x}%, 100% - 144px)`,
                top: `${y}%`,
              }}
            >
              <Summary project={selected} close={close} onDetails={() => details(selected.id)} />
            </div>
          )}
        </div>
      </div>
      <div className="preview-caption">Illustration · No real locations</div>
      <button
        type="button"
        className="layer-toggle map-tool"
        aria-expanded={layers}
        onClick={() => setLayers(!layers)}
      >
        <Layers size={17} aria-hidden /> Satellite
      </button>
      {layers && (
        <div className="layer-message" role="status">
          Satellite imagery requires a live Google map. Only the fictional diagram is available.
          <button type="button" onClick={() => setLayers(false)}>
            Got it
          </button>
        </div>
      )}
      <div className="map-zoom">
        <button
          className="map-tool"
          type="button"
          aria-label="Reset map view"
          onClick={() => setZoom(1)}
        >
          <Maximize size={18} aria-hidden />
        </button>
        <div>
          <button
            className="map-tool"
            type="button"
            aria-label="Zoom in"
            disabled={zoom >= 2.5}
            onClick={() => setZoom(zoom + 0.5)}
          >
            <Plus size={21} aria-hidden />
          </button>
          <button
            className="map-tool"
            type="button"
            aria-label="Zoom out"
            disabled={zoom <= 1}
            onClick={() => setZoom(zoom - 0.5)}
          >
            <Minus size={21} aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
