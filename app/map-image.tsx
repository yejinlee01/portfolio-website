"use client";

import { useEffect, useRef, useState } from "react";

const RETRIES = 3;

/** Map photo that asks again when a request fails, instead of staying blank. */
export default function MapImage({ src }: { src: string }) {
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
  return <img ref={image} src={attempt ? `${src}&retry=${attempt}` : src} alt="" draggable={false} onError={retry} />;
}
