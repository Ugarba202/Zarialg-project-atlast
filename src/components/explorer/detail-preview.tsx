import { ArrowLeft, MapPin } from "lucide-react";
import { findCategory } from "@/lib/categories";
import { isLocation, type Project } from "@/lib/explorer/locations";
import { PhotoGallery } from "./photo-gallery";
import { StatusLabel } from "./project-card";
import { ProjectArt } from "./project-art";

export function DetailPreview({
  project,
  onBack,
  showMap,
  list,
}: {
  project: Project;
  onBack: () => void;
  showMap: () => void;
  list: boolean;
}) {
  const location = isLocation(project) ? project : null;
  return (
    <article className="preview-detail">
      <button className="text-link" type="button" onClick={onBack}>
        <ArrowLeft size={18} aria-hidden /> Back to {list ? "list" : "map"}
      </button>
      <div className="detail-layout">
        {location?.photos.length ? (
          <PhotoGallery key={location.id} photos={location.photos} />
        ) : (
          <ProjectArt category={project.category} detail />
        )}
        <div>
          <p className="mb-2 text-sm font-semibold text-forest">
            {location ? "Location under review" : "Fictional project"}
          </p>
          <h1 className="section-title">{project.title}</h1>
          <div className="project-meta">
            {findCategory(project.category)?.label} <StatusLabel status={project.status} />
          </div>
          <p className="my-5 text-muted">
            {location
              ? "The location and project information are awaiting independent verification."
              : "This example shows how project information will appear. Its status is illustrative."}
          </p>
          <section className="rounded-xl bg-mist p-5">
            <h2 className="text-lg font-semibold">Location &amp; sources</h2>
            <dl className="my-3 grid grid-cols-2 gap-y-2 text-sm">
              <dt>Location</dt>
              <dd>
                {location?.position
                  ? `${location.position.lat.toFixed(7)}, ${location.position.lng.toFixed(7)}`
                  : "Not provided"}
              </dd>
              <dt>Public source</dt>
              <dd>{location ? "Not provided" : "None · fictional"}</dd>
            </dl>
            {(!location || location.position) && (
              <button className="text-link" type="button" onClick={showMap}>
                <MapPin size={17} aria-hidden /> {location ? "View on map" : "View on preview map"}
              </button>
            )}
          </section>
        </div>
      </div>
    </article>
  );
}
