import { ArrowRight, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { findCategory } from "@/lib/categories";
import { isLocation, type Project } from "@/lib/explorer/locations";
import { ProjectArt } from "./project-art";

export function StatusLabel({ status }: { status: Project["status"] }) {
  return (
    <span className="project-status" data-status={status}>
      {status}
    </span>
  );
}

export function ProjectCard({
  project,
  selected,
  onSelect,
  onDetails,
}: {
  project: Project;
  selected: boolean;
  onSelect: () => void;
  onDetails: () => void;
}) {
  const photo = isLocation(project) && project.photos[0];
  const [failed, setFailed] = useState(false);
  return (
    <li className="project-card" data-selected={selected}>
      {photo && !failed ? (
        <Image
          className="project-art object-cover"
          width={90}
          height={90}
          src={photo.src}
          alt={photo.alt}
          onError={() => setFailed(true)}
        />
      ) : (
        <ProjectArt category={project.category} />
      )}
      <div className="min-w-0">
        <button
          className="project-name"
          type="button"
          aria-pressed={selected}
          onClick={isLocation(project) && !project.position ? onDetails : onSelect}
        >
          {project.title}
        </button>
        <div className="project-meta">
          {findCategory(project.category)?.label}
          <StatusLabel status={project.status} />
          {isLocation(project) && !project.position && <span>List only</span>}
        </div>
        <button
          type="button"
          className="project-link"
          onClick={onDetails}
          aria-label={`View details for ${project.title}`}
        >
          View details <ArrowRight size={15} aria-hidden />
        </button>
      </div>
    </li>
  );
}

export function Summary({
  project,
  close,
  onDetails,
}: {
  project: Project;
  close: () => void;
  onDetails: () => void;
}) {
  return (
    <aside className="project-summary" aria-label="Selected project" aria-live="polite">
      <button className="close-summary" aria-label="Close summary" type="button" onClick={close}>
        <X size={18} aria-hidden />
      </button>
      <h2>{project.title}</h2>
      <div className="project-meta">
        {findCategory(project.category)?.label}
        <StatusLabel status={project.status} />
      </div>
      <button type="button" className="project-link" onClick={onDetails}>
        View details <ArrowRight size={16} aria-hidden />
      </button>
    </aside>
  );
}
