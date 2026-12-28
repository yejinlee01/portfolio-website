"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { Project } from "@/lib/archive";
import { mapThumbnailUrl, smallThumbnailUrl } from "@/lib/media";
import { projectPath, sitePath } from "@/lib/site-path";
import PortfolioHeader from "./portfolio-header";
import MapProjectDetail, { type MapSelection } from "./map-project-detail";
import MapImage from "./map-image";
import { settleTiles, tileBox, type TileBox } from "./map-layout";
import { mapCells, occurrenceId, type Point } from "./map-field";
import { useMapCamera } from "./map-camera";
import "./landing-map.css";

const WIDTH = 1440, HEIGHT = 820;
const DRAG_GAIN = .5;
// One [centre x, centre y, size] per landing image, in the order of settings.landingImages.
const POSITIONS = [
  [285,172,230], [765,140,186], [1200,190,186], [220,500,184],
  [633,402,262], [1130,446,214], [806,656,218],
];
const PERIOD = { width: 1560, height: 900, stagger: 330, columnDrop: 150 };
type Tile = { project: Project; image?: Project["images"][number]; index: number } & TileBox;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const tileId = (tile: Tile) => tile.image?.id ?? tile.project.id;

function makeTiles(projects: Project[], imageIds: string[]) {
  const chosen = imageIds.flatMap((id) => projects.flatMap((project) => project.images.flatMap((image, index) => image.id === id ? [{ project, image, index }] : [])));
  return chosen.map((tile, i): Tile => {
    const [x, y, size] = POSITIONS[i] ?? [200 + (i % 4) * 340, PERIOD.height + 90 + Math.floor((i - POSITIONS.length) / 4) * 260, 190];
    return { ...tile, x, y, ...tileBox(size, tile.image) };
  });
}

export default function LandingMap({ projects, imageIds, title }: { projects: Project[]; imageIds: string[]; title: string }) {
  const [lang, setLang] = useState<"ko" | "en">("ko");
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [selection, setSelection] = useState<MapSelection | null>(null);
  const stage = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const camera = useMapCamera(stage, world, WIDTH, HEIGHT);
  const { sceneBounds, zoom } = camera;
  const openedTile = useRef<HTMLAnchorElement>(null);
  const points = useRef(new Map<number, Point>());
  const gesture = useRef<{ start: Point; previous: Point; distance: number; moved: boolean; velocity: Point; lastTime: number } | null>(null);
  const ignoreClick = useRef(false);
  const { tiles, period } = useMemo(() => {
    const placed = makeTiles(projects, imageIds);
    const period = { ...PERIOD, height: Math.max(PERIOD.height, Math.ceil(Math.max(0, ...placed.map(tile => tile.y + tile.height / 2)) + 64)) };
    return { tiles: settleTiles(placed, period), period };
  }, [projects, imageIds]);
  const activeTile = dragging || selection ? null : hovered ?? focused;
  const t = (ko: string, en: string) => lang === "ko" ? ko : en;
  const scene = useMemo(() => {
    const bounds = sceneBounds;
    const halfW = (bounds.right - bounds.left) / 2, halfH = (bounds.bottom - bounds.top) / 2;
    const center = { x: bounds.left + halfW, y: bounds.top + halfH };
    const overlaps = (x1: number, y1: number, x2: number, y2: number, pad = 0) =>
      x2 >= bounds.left - pad && x1 <= bounds.right + pad && y2 >= bounds.top - pad && y1 <= bounds.bottom + pad;
    const instances = mapCells(bounds, period, 180).flatMap(cell => tiles.flatMap(tile => {
      const x = cell.x + tile.x, y = cell.y + tile.y, rx = tile.width / 2, ry = tile.height / 2;
      if (!overlaps(x-rx, y-ry, x+rx, y+ry, 24)) return [];
      return [{ tile, x, y, id: occurrenceId(cell.col, cell.row, tileId(tile)), distance: Math.hypot((x - center.x) / halfW, (y - center.y) / halfH) }];
    }));
    const preferred = new Map<string, (typeof instances)[number]>();
    for (const instance of instances) {
      const id = tileId(instance.tile);
      if (instance.distance < (preferred.get(id)?.distance ?? Infinity)) preferred.set(id, instance);
    }
    return { instances, preferred };
  }, [sceneBounds, tiles, period]);

  useEffect(() => {
    if (localStorage.getItem("archive-language") === "en") setLang("en");
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const language = (next: "ko" | "en") => { localStorage.setItem("archive-language", next); setLang(next); };
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wheel = (event: WheelEvent) => {
      if (event.target instanceof Element && event.target.closest("button,nav")) return;
      if (!event.deltaY) return;
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1);
      zoom(Math.exp(-clamp(pixels, -160, 160) * .0011), { x: event.clientX - rect.left, y: event.clientY - rect.top });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoom]);

  const localPoint = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const pinchCenter = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

  const pointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || points.current.size === 2) return;
    const point = localPoint(e);
    points.current.set(e.pointerId, point);
    if (points.current.size === 1) {
      camera.freeze();
      ignoreClick.current = false;
      gesture.current = { start: point, previous: point, distance: 0, moved: false, velocity: { x: 0, y: 0 }, lastTime: e.timeStamp };
    } else if (points.current.size === 2 && gesture.current) {
      const [a,b] = [...points.current.values()];
      const center = pinchCenter(a, b);
      gesture.current = { start: center, previous: center, distance: Math.max(1, Math.hypot(a.x-b.x,a.y-b.y)), moved: true, velocity: { x: 0, y: 0 }, lastTime: e.timeStamp };
      ignoreClick.current = true;
      setDragging(true);
      for (const id of points.current.keys()) e.currentTarget.setPointerCapture(id);
    }
  };
  const pointerMove = (e: PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g || !points.current.has(e.pointerId)) return;
    const point = localPoint(e);
    points.current.set(e.pointerId, point);
    if (points.current.size === 2 && g.distance > 0) {
      const [a,b] = [...points.current.values()];
      const distance = Math.max(1, Math.hypot(a.x-b.x,a.y-b.y));
      const center = pinchCenter(a, b);
      zoom(distance / g.distance, center, 42, g.previous);
      g.distance = distance;
      g.previous = center;
      return;
    }
    if (!g.moved && Math.hypot(point.x-g.start.x,point.y-g.start.y) < 5) return;
    if (!g.moved) {
      g.moved = true; setDragging(true); ignoreClick.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const dx = (point.x - g.previous.x) * DRAG_GAIN;
    const dy = (point.y - g.previous.y) * DRAG_GAIN;
    g.previous = point;
    const dt = Math.max(1, e.timeStamp - g.lastTime);
    const blend = Math.min(1, dt / 35);
    g.velocity = { x: g.velocity.x * (1 - blend) + dx / dt * blend, y: g.velocity.y * (1 - blend) + dy / dt * blend };
    g.lastTime = e.timeStamp;
    camera.drag(dx, dy);
  };
  const pointerEnd = (e: PointerEvent<HTMLElement>) => {
    if (!points.current.delete(e.pointerId)) return;
    if (!points.current.size) {
      const g = gesture.current;
      if (g?.moved && !g.distance && e.type === "pointerup" && e.timeStamp - g.lastTime < 90) camera.fling(g.velocity);
      gesture.current = null; setDragging(false);
    } else if (gesture.current) { gesture.current.previous = [...points.current.values()][0]; gesture.current.distance = 0; gesture.current.velocity = { x: 0, y: 0 }; }
  };
  const reveal = (point: Point, target: HTMLElement) => {
    if (!target.matches(":focus-visible")) return;
    const { frame, view, scale } = camera.current();
    const x = frame.w/2 + view.x + (point.x-WIDTH/2)*scale;
    const y = frame.h/2 + view.y + (point.y-HEIGHT/2)*scale;
    const inset = Math.min(frame.w*.22, 110);
    camera.pan(clamp(x,inset,frame.w-inset)-x, clamp(y,96,frame.h-125)-y, 46);
  };
  const closeDetail = () => {
    setSelection(null);
    requestAnimationFrame(() => (openedTile.current?.isConnected ? openedTile.current : stage.current)?.focus({ preventScroll: true }));
  };

  return <div className="landing-map">
    <PortfolioHeader title={title} language={lang} />
    <main ref={stage} className={"map-stage" + (dragging ? " is-dragging" : "")} tabIndex={0} aria-label={t("작품 지도. 방향키로 이동, 더하기와 빼기로 확대 및 축소","Works map. Arrow keys pan; plus and minus zoom")}
      onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd}
      onLostPointerCapture={(e) => { if (e.target === e.currentTarget) pointerEnd(e); }}
      onClickCapture={(e) => { if (ignoreClick.current && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); ignoreClick.current = false; } }}
      onKeyDown={(e) => {
        if (e.key === "+" || e.key === "=" || e.key === "-") { e.preventDefault(); zoom(e.key === "-" ? 1 / 1.17 : 1.17); }
        else if (e.key === "Home") { e.preventDefault(); camera.reset(); }
        else if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)) {
          e.preventDefault(); camera.pan(e.key === "ArrowLeft" ? 70 : e.key === "ArrowRight" ? -70 : 0, e.key === "ArrowUp" ? 70 : e.key === "ArrowDown" ? -70 : 0, 55);
        }
      }}>
      <div className="map-world" ref={world} style={{ width: WIDTH, height: HEIGHT }}>
        {scene.instances.map((instance) => {
          const { tile, id, x, y } = instance;
          const name = t(tile.project.titleKo || tile.project.titleEn, tile.project.titleEn || tile.project.titleKo);
          return <a className={`map-tile${tile.image ? "" : " map-tile-text"}${activeTile === id ? " is-active" : ""}`} key={id} aria-label={name + (tile.index ? ` · ${tile.index + 1}` : "")} aria-haspopup="dialog"
            href={projectPath(tile.project.id)} tabIndex={scene.preferred.get(tileId(tile))?.id === id ? 0 : -1} style={{ left: x, top: y, width: tile.width, height: tile.height }}
            onPointerEnter={(event) => { if (event.pointerType !== "touch") setHovered(id); }}
            onPointerLeave={() => setHovered((current) => current === id ? null : current)}
            onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setFocused(id); reveal(instance, event.currentTarget); }}
            onBlur={() => setFocused((current) => current === id ? null : current)}
            onClick={(event) => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              const { x, y, width, height } = event.currentTarget.getBoundingClientRect();
              openedTile.current = event.currentTarget;
              setHovered(null);
              setSelection({ project: tile.project, image: tile.image, origin: { x, y, width, height } });
            }}>
            {tile.image ? <MapImage src={mapThumbnailUrl(tile.image)} small={smallThumbnailUrl(tile.image)} width={tile.width} /> : <span aria-hidden="true">{name}</span>}
            <span className="map-tile-label" aria-hidden="true">{name}{tile.project.year && <small>{tile.project.year}</small>}</span>
          </a>;
        })}
      </div>
      {!tiles.length && <div className="map-empty"><p>{t("작품 지도를 준비하고 있습니다.","The works map is being prepared.")}</p><a href={sitePath("/works/")}>{t("작품 목록 보기","Browse projects")} ↗</a></div>}
    </main>
    <footer className="map-footer"><div className="map-note"><p>{t("도면과 모형, 이미지로 공간을 만들어 가는 과정을 기록합니다.","Drawings, models and images trace the making of spaces.")}</p><a href={sitePath("/works/")}>{t("전체 작업 보기","View all projects")} →</a></div><div className="map-language" aria-label={t("언어","Language")}><button aria-pressed={lang==="ko"} onClick={() => language("ko")}>KO</button><span>/</span><button aria-pressed={lang==="en"} onClick={() => language("en")}>EN</button></div></footer>
    {selection && <MapProjectDetail selection={selection} title={title} language={lang} onClose={closeDetail} />}
  </div>;
}
