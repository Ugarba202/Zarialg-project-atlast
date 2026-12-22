import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, ImageOff, X } from "lucide-react";
import type { Photo } from "@/lib/explorer/locations";

function GalleryImage({ photo, full = false }: { photo: Photo; full?: boolean }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span className="grid justify-items-center gap-2">
      <ImageOff aria-hidden /> Photo unavailable
    </span>
  ) : (
    <Image
      src={photo.src}
      alt={photo.alt}
      fill
      className="object-contain"
      sizes={full ? "100vw" : "(max-width: 927px) 100vw, 460px"}
      onError={() => setFailed(true)}
    />
  );
}

export function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | undefined>(undefined);
  const photo = photos[index];
  const step = (offset: number) =>
    setIndex((current) => (current + offset + photos.length) % photos.length);
  const controls = (
    <div className="gallery-controls">
      {photos.length > 1 && (
        <button aria-label="Previous photo" onClick={() => step(-1)}>
          <ChevronLeft />
        </button>
      )}
      <span aria-live="polite">
        {index + 1} / {photos.length} · {photo.caption}
      </span>
      {photos.length > 1 && (
        <button aria-label="Next photo" onClick={() => step(1)}>
          <ChevronRight />
        </button>
      )}
    </div>
  );
  return (
    <div
      className="gallery"
      role="group"
      aria-label="Project photographs"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          step(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onTouchStart={(event) => {
        touchX.current = event.touches.length === 1 ? event.touches[0].clientX : undefined;
      }}
      onTouchEnd={(event) => {
        if (touchX.current === undefined) return;
        const distance = touchX.current - event.changedTouches[0].clientX;
        if (Math.abs(distance) > 55) step(distance > 0 ? 1 : -1);
        touchX.current = undefined;
      }}
    >
      <button
        className="gallery-photo"
        aria-label="Enlarge photo"
        onClick={() => dialog.current?.showModal()}
      >
        <GalleryImage key={photo.src} photo={photo} />
        <Expand
          className="absolute right-3 bottom-3 rounded-md bg-white p-2 text-ink"
          size={36}
          aria-hidden
        />
      </button>
      {controls}
      <dialog ref={dialog} aria-label="Enlarged project photographs">
        <button
          className="gallery-close"
          aria-label="Close gallery"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <div className="gallery-photo">
          <GalleryImage key={photo.src} photo={photo} full />
        </div>
        {controls}
      </dialog>
    </div>
  );
}
