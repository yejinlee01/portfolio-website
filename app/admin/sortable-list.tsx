"use client";

import { useEffect, useId, useRef, useState, type ReactNode, type PointerEvent } from "react";

type Item = { id: string };

export function moveItem<T extends Item>(items: T[], id: string, target: number): T[] {
  const index = items.findIndex((item) => item.id === id);
  if (index < 0 || target < 0 || target >= items.length || index === target) return items;
  const next = [...items];
  next.splice(target, 0, next.splice(index, 1)[0]);
  return next;
}

export default function SortableList<T extends Item>({ items, label, itemLabel, renderItem, onReorder, disabled = false }: {
  items: T[]; label: string; itemLabel: (item: T) => string;
  renderItem: (item: T, index: number) => ReactNode;
  onReorder: (items: T[]) => void; disabled?: boolean;
}) {
  const helpId = useId();
  const root = useRef<HTMLOListElement>(null);
  const drag = useRef<{ id: string; startY: number; moved: boolean; next: T[] } | null>(null);
  const [preview, setPreview] = useState<T[] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const pendingFocus = useRef<string | null>(null);
  useEffect(() => {
    if (disabled || !pendingFocus.current) return;
    Array.from(root.current?.querySelectorAll<HTMLButtonElement>(".sort-handle") ?? []).find((button) => button.dataset.sortId === pendingFocus.current)?.focus({ preventScroll: true });
    pendingFocus.current = null;
  }, [disabled, items]);
  const shown = preview ?? items;
  const announce = (next: T[], id: string) => setAnnouncement(`${itemLabel(next.find((item) => item.id === id)!)}: ${next.findIndex((item) => item.id === id) + 1} / ${next.length}`);
  const finish = (cancel: boolean) => {
    const current = drag.current;
    drag.current = null;
    setActiveId(null); setPreview(null);
    if (!cancel && current?.moved && current.next.some((item, index) => item.id !== items[index]?.id)) {
      announce(current.next, current.id); onReorder(current.next);
    }
  };
  const pointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || disabled) return;
    if (!current.moved && Math.abs(event.clientY - current.startY) < 6) return;
    current.moved = true;
    const rows = Array.from(root.current?.children ?? []) as HTMLElement[];
    if (!rows.length) return;
    const target = rows.reduce((best, row, index) => {
      const rect = row.getBoundingClientRect();
      const distance = Math.abs(event.clientY - (rect.top + rect.height / 2));
      return distance < best.distance ? { index, distance } : best;
    }, { index: 0, distance: Infinity }).index;
    const next = moveItem(current.next, current.id, target);
    if (next !== current.next) { current.next = next; setPreview(next); announce(next, current.id); }
    if (event.clientY < 70) window.scrollBy(0, -18);
    else if (event.clientY > window.innerHeight - 70) window.scrollBy(0, 18);
  };
  const move = (id: string, target: number) => {
    const next = moveItem(items, id, target);
    if (next !== items) { pendingFocus.current = id; announce(next, id); onReorder(next); }
  };
  return <div className="sortable-group">
    <p className="sort-help" id={helpId}>⠿ 손잡이를 드래그해 순서를 바꾸세요. 위·아래 버튼이나 키보드 방향키로도 옮길 수 있습니다.</p>
    <ol ref={root} className="sortable-list" aria-label={label} aria-busy={disabled}>
      {shown.map((item, index) => <li key={item.id} className={`sortable-row${activeId === item.id ? " is-dragging" : ""}`}>
        <button type="button" className="sort-handle" data-sort-id={item.id} disabled={disabled || items.length < 2} aria-label={`${itemLabel(item)} 순서 이동`} aria-describedby={helpId}
          onPointerDown={(event) => {
            if (event.button !== 0 || disabled || items.length < 2) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { id: item.id, startY: event.clientY, moved: false, next: [...items] };
            setActiveId(item.id);
          }} onPointerMove={pointerMove} onPointerUp={() => finish(false)} onPointerCancel={() => finish(true)} onLostPointerCapture={() => { if (drag.current) finish(true); }}
          onKeyDown={(event) => {
            if (event.key === "Escape") { finish(true); return; }
            if (drag.current) return;
            const target = event.key === "ArrowUp" ? index - 1 : event.key === "ArrowDown" ? index + 1 : event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : null;
            if (target !== null) { event.preventDefault(); move(item.id, target); }
          }}><span aria-hidden="true">⠿</span></button>
        <div className="sortable-content">{renderItem(item, index)}</div>
        <div className="sort-arrows"><button type="button" disabled={disabled || index === 0} aria-label={`${itemLabel(item)} 위로`} onClick={() => move(item.id, index - 1)}>↑</button><button type="button" disabled={disabled || index === items.length - 1} aria-label={`${itemLabel(item)} 아래로`} onClick={() => move(item.id, index + 1)}>↓</button></div>
      </li>)}
    </ol>
    <span className="sort-announcement" role="status" aria-live="polite">{announcement}</span>
  </div>;
}
