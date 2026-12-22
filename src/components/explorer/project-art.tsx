import { ImageOff } from "lucide-react";
import type { CategoryId } from "@/lib/categories";
import { Crest } from "@/components/ui/crest";
import { categoryStyles } from "../category-index";

export function ProjectArt({
  category,
  detail = false,
}: {
  category: CategoryId;
  detail?: boolean;
}) {
  if (category === "education") {
    return (
      <figure
        className={
          detail ? "photo-unavailable school-placeholder" : "project-art school-placeholder"
        }
      >
        <Crest size={detail ? 152 : 56} />
        <figcaption>{detail ? "School photo placeholder" : "Placeholder"}</figcaption>
      </figure>
    );
  }

  if (detail) {
    return (
      <div className="photo-unavailable">
        <ImageOff size={38} strokeWidth={1.5} aria-hidden />
        No photograph available
      </div>
    );
  }

  const { Icon, tone } = categoryStyles[category];
  return (
    <span aria-hidden className={`project-art ${tone}`}>
      <Icon size={36} strokeWidth={1.45} />
    </span>
  );
}
