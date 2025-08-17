export interface ImageWidgetProps {
  src: string;
  alt: string;
  objectFit: "cover" | "contain" | "fill" | "none" | "scale-down";
}

export const ImageWidget = ({ src, alt, objectFit }: ImageWidgetProps) => {
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      style={{
        width: "100%",
        height: "100%",
        objectFit,
        display: "block",
      }}
      onDragStart={(e) => e.preventDefault()}
    />
  );
};
