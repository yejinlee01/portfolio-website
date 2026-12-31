"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { Project } from "@/lib/archive";
import { mapThumbnailUrl, mediaUrl } from "@/lib/media";
import PortfolioHeader from "./portfolio-header";
import { projectDetails } from "@/lib/project-details";

export type MapSelection = {
  project: Project;
  image?: Project["images"][number];
  origin: { x: number; y: number; width: number; height: number };
};

export default function MapProjectDetail({ selection, title, language, onClose }: {
  selection: MapSelection; title: string; language: "ko" | "en"; onClose: () => void;
}) {
  const { project, origin } = selection;
  const headingId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [image, setImage] = useState(selection.image);
  const [loadedId, setLoadedId] = useState<string>();
  const text = (ko: string, en: string) => language === "ko" ? ko || en : en || ko;
  const name = text(project.titleKo, project.titleEn);
  const alt = image ? text(image.altKo, image.altEn) : "";
  const { name: heading, subtitle, body, metadata } = projectDetails(project, language);
  const otherImages = project.images.filter((photo) => photo.id !== image?.id);


  useLayoutEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    if (!panel.open) panel.showModal();
    closeButton.current?.focus({ preventScroll: true });
    const media = frame.current;
    if (!media || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = media.getBoundingClientRect();
    const scale = Math.min(1, origin.width / target.width, origin.height / target.height);
    const dx = origin.x + origin.width / 2 - (target.x + target.width / 2);
    const dy = origin.y + origin.height / 2 - (target.y + target.height / 2);
    const motion = media.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
      { transform: "translate(0,0) scale(1)" },
    ], { duration: 440, easing: "cubic-bezier(.22,.74,.22,1)" });
    return () => motion.cancel();
  }, [origin]);

  const showImage = (photo: Project["images"][number]) => {
    setImage(photo);
    requestAnimationFrame(() => {
      figure.current?.focus({ preventScroll: true });
      if (matchMedia("(max-width: 699px)").matches) {
        figure.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }
    });
  };

  return <dialog className="map-detail-dialog" ref={dialog} aria-labelledby={headingId} onClose={onClose}>
    <PortfolioHeader title={title} language={language} />
    <div className="map-detail-toolbar">
      <button ref={closeButton} type="button" onClick={() => dialog.current?.close()}>{text("지도 돌아가기", "Back to map")} <span aria-hidden="true">×</span></button>
    </div>
    <div className={`map-detail-layout${image ? "" : " is-text-only"}`}>
      {image && <figure className="map-detail-figure" tabIndex={-1} ref={figure}>
        <div className="map-detail-frame" ref={frame}>
          <img src={mapThumbnailUrl(image)} alt="" aria-hidden="true" />
          <img key={image.id} className={loadedId === image.id ? "is-loaded" : ""} src={mediaUrl(image)} alt={alt || name} decoding="async" onLoad={() => setLoadedId(image.id)} />
        </div>
        {alt && alt !== name && <figcaption>{alt}</figcaption>}
      </figure>}
      <article className="map-detail-copy">
        <h1 id={headingId}>{heading}{subtitle && <> <span className="title-sub">{subtitle}</span></>}</h1>
        {metadata.length > 0 && <dl>{metadata.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
        {body && <p className="map-detail-body">{body}</p>}
        {project.videoUrl && <a className="map-detail-video" href={project.videoUrl} target="_blank" rel="noopener noreferrer">{text("영상 보기 ↗", "Watch video ↗")}</a>}
        {otherImages.length > 0 && <section className="map-detail-gallery" aria-labelledby={`${headingId}-gallery`}>
          <h2 id={`${headingId}-gallery`}>{text("다른 사진", "More images")}</h2>
          <div className="map-gallery-grid">{otherImages.map((photo) => {
            const index = project.images.indexOf(photo) + 1;
            const caption = text(photo.altKo, photo.altEn);
            return <button key={photo.id} type="button" onClick={() => showImage(photo)} aria-label={caption ? text(`사진 ${index}: ${caption} 확대`, `Enlarge image ${index}: ${caption}`) : text(`사진 ${index} 확대`, `Enlarge image ${index}`)}>
              <img src={mapThumbnailUrl(photo)} alt="" loading="lazy" decoding="async" />
              <span>{String(index).padStart(2, "0")}{caption && ` · ${caption}`}</span>
            </button>;
          })}</div>
        </section>}
      </article>
    </div>
  </dialog>;
}
