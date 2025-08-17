import { useRef } from "react";
import { TransformableWrapper } from "./TransformableWrapper";
import type { IWidget } from "../types";
import { Widget } from "./widgets/Widget";

// type Rect = { x: number; y: number; w: number; h: number };
// type Min = { w: number; h: number };
// type Handle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const widgets: IWidget[] = [
  {
    id: 1,
    positionParams: {
      rect: { x: 20, y: 20, w: 260, h: 120 },
      zIndex: 3,
    },
    type: "text",
    content: {
      text: "Hello, world!Hello, world!Hello, world!",
      color: "#000",
      bgColor: "#fff",
    },
  },
  {
    id: 2,
    positionParams: {
      rect: { x: 320, y: 60, w: 220, h: 180 },
      zIndex: 2,
    },
    type: "image",
    content: {
      src: "https://picsum.photos/400/300",
      alt: "demo",
      objectFit: "cover",
    },
  },
];

export interface CanvaProps {
  snap?: number;
  widgets?: IWidget[];
}

export default function Canva(props: CanvaProps) {
  const { snap } = props;
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="container" ref={containerRef}>
      {widgets.map((widget) => (
        <TransformableWrapper
          key={widget.id}
          zIndex={widget.positionParams.zIndex}
          containerRef={containerRef}
          initial={widget.positionParams.rect}
          min={{ w: 120, h: 80 }}
          snap={snap}
        >
          <Widget widgetContent={widget.content} type={widget.type} />
        </TransformableWrapper>
      ))}
    </div>
  );
}
