import { useRef } from "react";
import "./styles.css";
import { TransformableWrapper } from "./components/TransformableWrapper";
import { create } from "zustand";
import Canva from "./components/Canva";
import "./styles.css";

type Rect = { x: number; y: number; w: number; h: number };
// type Min = { w: number; h: number };
// type Handle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

interface IWidget {
  id: number;
  rect: Rect;
  zIndex: number;
  type: "text" | "image";
}

interface StoreState {
  widgets: IWidget[];
  addWidget: (widget: IWidget) => void;
  updateWidget: (widget: IWidget) => void;
  removeWidget: (id: number) => void;
}

// const store = create()

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  return <Canva snap={20} />;
}
