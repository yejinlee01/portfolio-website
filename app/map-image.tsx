"use client";

import { useEffect, useRef, useState } from "react";

const RETRIES = 3;

/** Map photo that asks again when a request fails, instead of staying blank. */
export default function MapImage({ src, small, width }: { src: string; small: string; width: number }) {
  const [attempt, setAttempt] = useState(0);
  const image = useRef<HTMLImageElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const retry = () => {
    if (attempt >= RETRIES) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAttempt(attempt + 1), 600 * (attempt + 1));
  };
  useEffect(() => {
    // The request may have failed before React attached onError.
    const el = image.current;
    if (el?.complete && !el.naturalWidth) timer.current = setTimeout(() => setAttempt(1), 600);
    return () => clearTimeout(timer.current);
  }, []);
  const suffix = attempt ? `&retry=${attempt}` : "";
  // The map zooms up to 2x, so ask for twice the resting width.
  return <img ref={image} srcSet={`${small}${suffix} 600w, ${src}${suffix} 1200w`} sizes={`${Math.ceil(width * 2)}px`} src={src + suffix} alt="" draggable={false} onError={retry} />;
}
