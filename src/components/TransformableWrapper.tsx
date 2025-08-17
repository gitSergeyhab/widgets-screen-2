import React, { useEffect, useRef, useState } from "react";

type Rect = { x: number; y: number; w: number; h: number };
type Min = { w: number; h: number };
type Handle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

interface Props {
  containerRef: React.RefObject<HTMLElement | null>;
  initial: Rect;
  zIndex: number;
  min?: Min;
  children: React.ReactNode;
  /** шаг сетки (опция). По умолчанию без привязки */
  snap?: number | null;
  /** Блокировать только ресайз, оставить перетаскивание */
  lockResize?: boolean;
  /** Блокировать только драг */
  lockDrag?: boolean;
}

export const TransformableWrapper: React.FC<Props> = ({
  containerRef,
  initial,
  min = { w: 40, h: 40 },
  snap = null,
  lockResize = false,
  lockDrag = false,
  children,
  zIndex,
}) => {
  const [rect, setRect] = useState<Rect>(initial);
  const [containerBox, setContainerBox] = useState<DOMRect | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // отслеживаем размеры контейнера (ResizeObserver)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const setBox = () => setContainerBox(el.getBoundingClientRect());
    setBox();

    const ro = new ResizeObserver(setBox);
    ro.observe(el);
    window.addEventListener("scroll", setBox, true);
    window.addEventListener("resize", setBox);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", setBox, true);
      window.removeEventListener("resize", setBox);
    };
  }, [containerRef]);

  // хелперы
  const clamp = (val: number, min: number, max: number) =>
    Math.max(min, Math.min(max, val));
  const snapIfNeed = (v: number) => (snap ? Math.round(v / snap) * snap : v);

  const clampRectToContainer = (r: Rect): Rect => {
    if (!containerBox) return r;
    const maxX = Math.max(0, containerBox.width - r.w);
    const maxY = Math.max(0, containerBox.height - r.h);
    return {
      x: clamp(r.x, 0, maxX),
      y: clamp(r.y, 0, maxY),
      w: clamp(r.w, min.w, containerBox.width),
      h: clamp(r.h, min.h, containerBox.height),
    };
  };

  // ========= DRAG =========
  const dragState = useRef<{
    startX: number;
    startY: number;
    startRect: Rect;
  } | null>(null);

  const onDragStart: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (lockDrag) return;
    if ((e.target as HTMLElement).dataset.handle) return; // если попали по ручке — не драг
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      startRect: { ...rect },
    };
  };

  const onDragMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!dragState.current) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    let next: Rect = {
      ...dragState.current.startRect,
      x: dragState.current.startRect.x + dx,
      y: dragState.current.startRect.y + dy,
    };
    next = clampRectToContainer(next);
    if (snap) {
      next.x = snapIfNeed(next.x);
      next.y = snapIfNeed(next.y);
    }
    setRect(next);
  };

  const onDragEnd: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!dragState.current) return;
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    dragState.current = null;
  };

  // ========= RESIZE =========
  const rsState = useRef<{
    handle: Handle;
    startX: number;
    startY: number;
    startRect: Rect;
  } | null>(null);

  const onResizeStart =
    (h: Handle) => (e: React.PointerEvent<HTMLDivElement>) => {
      if (lockResize) return;
      e.stopPropagation();
      (boxRef.current as HTMLElement).setPointerCapture(e.pointerId);
      rsState.current = {
        handle: h,
        startX: e.clientX,
        startY: e.clientY,
        startRect: { ...rect },
      };
    };

  const onResizeMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!rsState.current) return;
    e.preventDefault();
    const { handle, startX, startY, startRect } = rsState.current;
    let dx = e.clientX - startX;
    let dy = e.clientY - startY;

    let x = startRect.x;
    let y = startRect.y;
    let w = startRect.w;
    let h = startRect.h;

    const affectW = (side: "e" | "w") => {
      if (side === "e") w = startRect.w + dx;
      if (side === "w") {
        w = startRect.w - dx;
        x = startRect.x + dx;
      }
    };
    const affectH = (side: "s" | "n") => {
      if (side === "s") h = startRect.h + dy;
      if (side === "n") {
        h = startRect.h - dy;
        y = startRect.y + dy;
      }
    };

    if (handle.includes("e")) affectW("e");
    if (handle.includes("w")) affectW("w");
    if (handle.includes("s")) affectH("s");
    if (handle.includes("n")) affectH("n");

    // минимальные размеры
    w = Math.max(w, min.w);
    h = Math.max(h, min.h);

    // не выходить за контейнер
    if (containerBox) {
      // справа/снизу
      if (x + w > containerBox.width) {
        if (handle.includes("e") || handle === "se" || handle === "ne") {
          w = containerBox.width - x;
        } else {
          // если тянем с левой стороны — подвинем x
          const over = x + w - containerBox.width;
          x -= over;
        }
      }
      if (y + h > containerBox.height) {
        if (handle.includes("s") || handle === "se" || handle === "sw") {
          h = containerBox.height - y;
        } else {
          const over = y + h - containerBox.height;
          y -= over;
        }
      }
      // слева/сверху
      if (x < 0) {
        if (handle.includes("w")) {
          w += x; // x отрицательный => уменьшаем w
          x = 0;
        } else x = 0;
      }
      if (y < 0) {
        if (handle.includes("n")) {
          h += y;
          y = 0;
        } else y = 0;
      }
    }

    let next: Rect = { x, y, w, h };
    if (snap) {
      next = {
        x: snapIfNeed(next.x),
        y: snapIfNeed(next.y),
        w: Math.max(min.w, snapIfNeed(next.w)),
        h: Math.max(min.h, snapIfNeed(next.h)),
      };
      next = clampRectToContainer(next);
    }
    setRect(next);
  };

  const onResizeEnd: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!rsState.current) return;
    (boxRef.current as HTMLElement).releasePointerCapture(e.pointerId);
    rsState.current = null;
  };

  return (
    <div
      ref={boxRef}
      className="tw-box"
      style={{
        transform: `translate(${rect.x}px, ${rect.y}px)`,
        width: rect.w,
        height: rect.h,
        zIndex,
      }}
      onPointerDown={onDragStart}
      onPointerMove={(e) => {
        onDragMove(e);
        onResizeMove(e);
      }}
      onPointerUp={(e) => {
        onDragEnd(e);
        onResizeEnd(e);
      }}
    >
      {/* Контент */}
      <div className="tw-content" style={{ display: "flex" }}>
        {children}
      </div>

      {/* Рамка + ручки */}
      <div className="tw-border" />
      {(["n", "s", "e", "w", "ne", "nw", "se", "sw"] as Handle[]).map((h) => (
        <div
          key={h}
          data-handle
          className={`tw-handle tw-${h}`}
          onPointerDown={onResizeStart(h)}
          title={h.toUpperCase()}
        />
      ))}
    </div>
  );
};
