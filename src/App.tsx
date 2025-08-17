import { useRef } from "react";
import "./styles.css";
import { TransformableWrapper } from "./TransformableWrapper";

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="container" ref={containerRef}>
      {/* Пример 1: карточка */}
      <TransformableWrapper
        containerRef={containerRef}
        initial={{ x: 20, y: 20, w: 260, h: 120 }}
        min={{ w: 120, h: 80 }}
      >
        <div className="card">
          <h3>Карточка</h3>
          <p>Тянется и двигается только рамка, содержимое — вместе с ней.</p>
        </div>
      </TransformableWrapper>

      {/* Пример 2: картинка */}
      <TransformableWrapper
        containerRef={containerRef}
        initial={{ x: 320, y: 60, w: 220, h: 180 }}
        min={{ w: 80, h: 80 }}
      >
        <img
          draggable={false}
  onDragStart={(e) => e.preventDefault()}
          src="https://picsum.photos/400/300"
          alt="demo"
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      </TransformableWrapper>
    </div>
  );
}
