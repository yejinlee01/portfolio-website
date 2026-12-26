"use client";

import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from "react";
import type { Project } from "@/lib/archive";
import { mapThumbnailUrl, smallThumbnailUrl } from "@/lib/media";
import { projectPath, sitePath } from "@/lib/site-path";
import PortfolioHeader from "./portfolio-header";
import MapProjectDetail, { type MapSelection } from "./map-project-detail";
import MapImage from "./map-image";
import { settleTiles, tileBox, type TileBox } from "./map-layout";
import { mapCells, nearestCopy, occurrenceId, ripplingPath, type Point } from "./map-field";
import { useMapCamera } from "./map-camera";
import "./landing-map.css";

const WIDTH = 1440, HEIGHT = 820;
const DRAG_GAIN = .5;
const PALETTE = ["#bedbc5", "#d6cae3", "#e8dca9", "#c0cfdf", "#ead0ca", "#d7d2c8", "#c8d0e7", "#c3dcdc", "#e6cfdc", "#d9dcb4", "#e9d3b8"];
const FOCUS_PALETTE = ["#568564", "#866899", "#a38839", "#547692", "#b2715f", "#84785f", "#6277a7", "#4f8585", "#a05c80", "#7d8544", "#a8743a"];
// The first 24 positions interlock within HEIGHT; later ones need a taller repeat.
const FIRST_SCREEN_TILES = 24;
const POSITIONS = [
  [251,105,128], [492,237,138], [740,266,104], [1059,226,126], [198,386,147],
  [605,422,118], [1193,385,128], [101,151,82], [420,91,93], [808,94,121],
  [1188,110,100], [1344,247,108], [363,476,93], [812,515,106], [1022,568,130],
  [190,628,113], [530,659,95], [700,733,121], [1173,733,122], [301,776,108],
  [1334,593,94], [963,774,89], [21,474,85], [59,740,94],
  [160,925,118], [470,890,104], [690,925,124], [905,955,100], [1110,905,116],
  [1310,860,102], [330,1050,126], [560,1095,108], [790,1120,114], [1010,1110,122],
  [1230,1060,104], [90,1110,98],
];
type Tile = { project: Project; image?: Project["images"][number]; index: number } & TileBox;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const tileId = (tile: Tile) => tile.image?.id ?? tile.project.id;

function makeTiles(projects: Project[]) {
  const ordered: { project: Project; image?: Project["images"][number]; index: number }[] = [];
  for (let i = 0; i < Math.max(1, ...projects.map((project) => project.images.length)); i++) {
    for (const project of projects) {
      if (project.images[i] || (!i && !project.images.length)) ordered.push({ project, image: project.images[i], index: i });
    }
  }
  return ordered.map((tile, i): Tile => {
    const [x, y, size] = POSITIONS[i] ?? [170 + (i % 8) * 155, HEIGHT + 80 + Math.floor((i - POSITIONS.length) / 8) * 160, 108];
    return { ...tile, x, y, ...tileBox(size, tile.image) };
  });
}

export default function LandingMap({ projects, title }: { projects: Project[]; title: string }) {
  const graphId = useId();
  const [lang, setLang] = useState<"ko" | "en">("ko");
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [selection, setSelection] = useState<MapSelection | null>(null);
  const stage = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const camera = useMapCamera(stage, world, WIDTH, HEIGHT);
  const { sceneBounds, motion, zoom } = camera;
  const openedTile = useRef<HTMLAnchorElement>(null);
  const points = useRef(new Map<number, Point>());
  const gesture = useRef<{ start: Point; previous: Point; distance: number; moved: boolean; velocity: Point; lastTime: number } | null>(null);
  const ignoreClick = useRef(false);
  const { tiles, period } = useMemo(() => {
    const placed = makeTiles(projects);
    const period = {
      width: WIDTH,
      height: placed.length <= FIRST_SCREEN_TILES ? HEIGHT : Math.ceil(Math.max(...placed.map(tile => tile.y + tile.height / 2)) + 64),
      stagger: 298,
      columnDrop: 137,
    };
    return { tiles: settleTiles(placed, period), period };
  }, [projects]);
  const ties = useMemo(() => projects.flatMap((project, i) => {
    const group = tiles.filter((tile) => tile.project.id === project.id);
    const paletteIndex = i % PALETTE.length;
    const color = PALETTE[paletteIndex], focusColor = FOCUS_PALETTE[paletteIndex];
    const make = (a: Tile, endpoint: Point & { col: number; row: number }, seed: number, b?: Tile) => {
      const first = ripplingPath(a, endpoint, seed, 0);
      const frames = seed % 3 === 0 ? null : [first, ...[Math.PI / 2, Math.PI, 3 * Math.PI / 2].map(phase => ripplingPath(a, endpoint, seed, phase)), first].join(";");
      return { id: tileId(b ?? a), projectId: project.id, a, b, endpoint, first, frames, seed, color, focusColor };
    };
    if (group.length < 2) return [];
    return group.slice(1).map((tile, j) => make(group[j], nearestCopy(group[j], tile, period), i+j, tile));
  }), [projects, tiles, period]);
  const activeTile = dragging || selection ? null : hovered ?? focused;
  const activeProject = selection?.project.id ?? sceneProject(activeTile);
  function sceneProject(id: string | null) {
    if (!id) return null;
    return tiles.find(tile => id.endsWith(`/${tileId(tile)}`))?.project.id ?? null;
  }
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
    const edges = mapCells(bounds, period, period.width + 88, period.height + 88).flatMap(cell => ties.flatMap((tie, index) => {
      const { a, b, endpoint } = tie;
      if (!overlaps(cell.x + Math.min(a.x, endpoint.x), cell.y + Math.min(a.y, endpoint.y), cell.x + Math.max(a.x, endpoint.x), cell.y + Math.max(a.y, endpoint.y), 82)) return [];
      return [{ tie, index, x: cell.x, y: cell.y, id: occurrenceId(cell.col, cell.row, tie.id),
        aId: occurrenceId(cell.col, cell.row, tileId(a)),
        bId: b ? occurrenceId(cell.col + endpoint.col, cell.row + endpoint.row, tileId(b)) : null }];
    }));
    return { instances, preferred, edges };
  }, [sceneBounds, tiles, ties, period]);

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
        <svg className={`map-threads${activeProject ? " has-active" : ""}`} width={WIDTH} height={HEIGHT} aria-hidden="true">
          <defs>{ties.map((tie, index) => <path id={`${graphId}-edge-${index}`} key={tie.id} d={tie.first}>
            {motion && !selection && tie.frames && <animate attributeName="d" values={tie.frames} dur={`${9 + tie.seed % 5}s`} repeatCount="indefinite" />}
          </path>)}</defs>
          {scene.edges.map(({ tie, index, x, y, id }) => {
            const highlighted = tie.projectId === activeProject;
            return <use key={id} href={`#${graphId}-edge-${index}`} x={x} y={y} className={highlighted ? "is-active" : undefined} stroke={highlighted ? tie.focusColor : tie.color} />;
          })}
        </svg>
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
    <footer className="map-footer"><div className="map-note"><p>{t("도면과 모형, 이미지로 공간을 만들어 가는 과정을 기록합니다. 이미지 사이의 선을 따라 작업을 탐색해 보세요.","Drawings, models and images trace the making of spaces. Follow the lines between images to explore the work.")}</p></div><div className="map-language" aria-label={t("언어","Language")}><button aria-pressed={lang==="ko"} onClick={() => language("ko")}>KO</button><span>/</span><button aria-pressed={lang==="en"} onClick={() => language("en")}>EN</button></div></footer>
    {selection && <MapProjectDetail selection={selection} title={title} language={lang} onClose={closeDetail} />}
  </div>;
}
