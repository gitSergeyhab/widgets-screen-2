export type WidgetType = "text" | "image";
export type Rect = { x: number; y: number; w: number; h: number };

interface PositionParams {
  rect: Rect;
  zIndex: number;
}

export interface ITextWidget {
  text: string;
  color: string;
  bgColor: string;
}

export interface IImageWidget {
  src: string;
  alt: string;
  objectFit: "cover" | "contain" | "fill" | "none" | "scale-down";
}

export interface IWidget {
  id: number;
  type: WidgetType;
  content: ITextWidget | IImageWidget;
  positionParams: PositionParams;
}
