"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { Bounds, Point } from "./map-field";

type Frame = { w: number; h: number };
type View = Point & { zoom: number };

const MIN_ZOOM = 1, MAX_ZOOM = 2;
const START: View = { x: 0, y: 0, zoom: 1 };
const SCENE_MARGIN = 190;
const INERTIA_DECAY_MS = 125;
const MAX_FLING_SPEED = .65;
const constrain = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const scaleOf = (frame: Frame, view: View, width: number, height: number) =>
  view.zoom * (frame.w < 700 ? Math.max(frame.w / 790, frame.h / 1090) : Math.max(frame.w / width, frame.h / height));

function boundsOf(frame: Frame, view: View, width: number, height: number, margin: number): Bounds {
  const scale = scaleOf(frame, view, width, height);
  const x = width / 2 - view.x / scale, y = height / 2 - view.y / scale;
  const rx = (frame.w / 2 + margin) / scale, ry = (frame.h / 2 + margin) / scale;
  return { left: x - rx, right: x + rx, top: y - ry, bottom: y + ry };
}

export function useMapCamera(stage: RefObject<HTMLElement | null>, world: RefObject<HTMLDivElement | null>, width: number, height: number) {
  const frame = useRef<Frame>({ w: width, h: height });
  const shown = useRef<View>(START);
  const target = useRef<View>(START);
  const timeConstant = useRef(65);
  const pending = useRef<number | null>(null);
  const previousTime = useRef(0);
  const inertia = useRef<Point | null>(null);
  const motionAllowed = useRef(false);
  const sharpen = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [motion, setMotion] = useState(false);
  const [sceneBounds, setSceneBounds] = useState(() => boundsOf(frame.current, START, width, height, SCENE_MARGIN));
  const cached = useRef(sceneBounds);

  const publish = useCallback((view: View) => {
    const next = boundsOf(frame.current, view, width, height, SCENE_MARGIN);
    cached.current = next;
    setSceneBounds(next);
  }, [width, height]);

  const draw = useCallback((view: View) => {
    if (!world.current) return;
    // Keep a cached layer only while moving. Left on, browsers stretch the first bitmap when zooming and photos blur.
    const layer = world.current;
    layer.style.willChange = "transform";
    clearTimeout(sharpen.current);
    sharpen.current = setTimeout(() => { layer.style.willChange = "auto"; }, 140);
    const f = frame.current;
    world.current.style.transform = `translate3d(${(f.w-width)/2+view.x}px,${(f.h-height)/2+view.y}px,0) scale(${scaleOf(f, view, width, height)})`;
  }, [height, width, world]);

  const tick = useCallback(function render(time: number) {
    pending.current = null;
    const dt = previousTime.current ? constrain(time - previousTime.current, 1, 45) : 16;
    previousTime.current = time;
    if (inertia.current) {
      const decay = Math.exp(-dt / INERTIA_DECAY_MS);
      const velocity = inertia.current;
      const distance = INERTIA_DECAY_MS * (1 - decay);
      const next = { ...shown.current, x: shown.current.x + velocity.x * distance, y: shown.current.y + velocity.y * distance };
      inertia.current = Math.hypot(velocity.x * decay, velocity.y * decay) < .012 ? null : { x: velocity.x * decay, y: velocity.y * decay };
      shown.current = next;
      target.current = next;
      draw(next);
      const visible = boundsOf(frame.current, next, width, height, 34);
      const available = cached.current;
      if (!inertia.current || visible.left < available.left || visible.right > available.right || visible.top < available.top || visible.bottom > available.bottom) publish(next);
      if (inertia.current) pending.current = requestAnimationFrame(render);
      else previousTime.current = 0;
      return;
    }
    const old = shown.current, aim = target.current;
    const blend = motionAllowed.current ? 1 - Math.exp(-dt / timeConstant.current) : 1;
    let next = {
      x: old.x + (aim.x - old.x) * blend,
      y: old.y + (aim.y - old.y) * blend,
      zoom: old.zoom + (aim.zoom - old.zoom) * blend,
    };
    const settled = Math.abs(next.x - aim.x) < .15 && Math.abs(next.y - aim.y) < .15 && Math.abs(next.zoom - aim.zoom) < .0005;
    if (settled) next = aim;
    shown.current = next;
    draw(next);

    const visible = boundsOf(frame.current, next, width, height, 34);
    const available = cached.current;
    if (settled || visible.left < available.left || visible.right > available.right || visible.top < available.top || visible.bottom > available.bottom) publish(next);
    if (!settled) pending.current = requestAnimationFrame(render);
    else previousTime.current = 0;
  }, [draw, height, publish, width]);

  const moveTo = useCallback((view: View, easing: number) => {
    inertia.current = null;
    if (view.x === target.current.x && view.y === target.current.y && view.zoom === target.current.zoom) return;
    target.current = view;
    timeConstant.current = easing;
    if (pending.current === null) pending.current = requestAnimationFrame(tick);
  }, [tick]);

  const zoomBy = useCallback((factor: number, at?: Point, easing = 110, from?: Point) => {
    const v = target.current;
    const center = { x: frame.current.w / 2, y: frame.current.h / 2 };
    const anchor = at ?? center, previous = from ?? anchor;
    const zoom = constrain(v.zoom * factor, MIN_ZOOM, MAX_ZOOM);
    const ratio = zoom / v.zoom;
    moveTo({ zoom, x: anchor.x - center.x + (v.x - previous.x + center.x) * ratio, y: anchor.y - center.y + (v.y - previous.y + center.y) * ratio }, easing);
  }, [moveTo]);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const resize = (w: number, h: number) => {
      if (!w || !h || (w === frame.current.w && h === frame.current.h)) return;
      frame.current = { w, h };
      draw(shown.current);
      publish(shown.current);
    };
    const observer = new ResizeObserver(([entry]) => resize(entry.contentRect.width, entry.contentRect.height));
    observer.observe(element);
    resize(element.clientWidth, element.clientHeight);
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => {
      motionAllowed.current = !preference.matches;
      setMotion(motionAllowed.current);
    };
    updateMotion();
    preference.addEventListener("change", updateMotion);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", updateMotion);
      if (pending.current !== null) cancelAnimationFrame(pending.current);
      pending.current = null;
      clearTimeout(sharpen.current);
      previousTime.current = 0;
    };
  }, [draw, publish, stage]);

  return {
    sceneBounds,
    motion,
    current: () => ({ frame: frame.current, view: shown.current, scale: scaleOf(frame.current, shown.current, width, height) }),
    freeze: () => {
      if (pending.current !== null) cancelAnimationFrame(pending.current);
      pending.current = null;
      previousTime.current = 0;
      inertia.current = null;
      target.current = shown.current;
    },
    drag: (dx: number, dy: number) => {
      if (!dx && !dy) return;
      const next = { ...shown.current, x: shown.current.x + dx, y: shown.current.y + dy };
      shown.current = next;
      target.current = next;
      draw(next);
      const visible = boundsOf(frame.current, next, width, height, 34);
      const available = cached.current;
      if (visible.left < available.left || visible.right > available.right || visible.top < available.top || visible.bottom > available.bottom) publish(next);
    },
    fling: (velocity: Point) => {
      if (!motionAllowed.current || Math.hypot(velocity.x, velocity.y) < .04) { publish(shown.current); return; }
      inertia.current = { x: constrain(velocity.x, -MAX_FLING_SPEED, MAX_FLING_SPEED), y: constrain(velocity.y, -MAX_FLING_SPEED, MAX_FLING_SPEED) };
      previousTime.current = 0;
      if (pending.current === null) pending.current = requestAnimationFrame(tick);
    },
    pan: (dx: number, dy: number, easing = 38) => {
      const v = target.current;
      moveTo({ ...v, x: v.x + dx, y: v.y + dy }, easing);
    },
    zoom: zoomBy,
    reset: () => moveTo(START, 80),
  };
}
