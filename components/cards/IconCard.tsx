import { ReactNode } from "react";

type IconCardProps = {
  icon: ReactNode;
  title: String;
  description: String;
  align?: "left" | "center" | "right";
  value?: number;
};

export default function IconCard({
  icon,
  title,
  description,
  align,
  value,
}: IconCardProps) {
  return (
    <div
      className={`flex flex-col items-${align || "center"} gap-4 shadow-[0_1px_2px_0px_var(--description),0_1px_1px_-1px_var(--description)] p-9 rounded-3xl`}
    >
      <div className="text-4xl">{icon}</div>
      <h3 className="text-2xl font-semibold capitalize">{title}</h3>
      {value !== undefined && (
        <p className="text-3xl font-semibold text-foreground">
          {value.toLocaleString()}
        </p>
      )}
      <p className="text-base text-gray-500">{description}</p>
    </div>
  );
}
