import type {
  IImageWidget,
  ITextWidget,
  IWidget,
  WidgetType,
} from "../../types";
import { ImageWidget } from "./ImageWidget";
import { TextWidget } from "./TextWidget";

export const Widget = ({
  widgetContent,
  type,
}: {
  widgetContent: IWidget["content"];
  type: WidgetType;
}) => {
  switch (type) {
    case "text":
      return <TextWidget {...(widgetContent as ITextWidget)} />;
    case "image":
      return <ImageWidget {...(widgetContent as IImageWidget)} />;
    default:
      return null;
  }
};
