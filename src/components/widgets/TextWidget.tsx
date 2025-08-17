export interface TextWidgetProps {
  text: string;
  color: string;
  bgColor: string;
}

export const TextWidget = (props: TextWidgetProps) => {
  return (
    <div
      className="text-widget"
      style={{
        backgroundColor: props.bgColor,
        color: props.color,
        flexGrow: 1,
      }}
    >
      {props.text}
    </div>
  );
};
