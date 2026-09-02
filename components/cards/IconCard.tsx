import { ReactNode } from "react";

type IconCardProps = {
  icon: ReactNode;
  title: String;
  description: String;
  align?: "left" | "center" | "right";
};

export default function IconCard({
  icon,
  title,
  description,
  align,
}: IconCardProps) {
  return (
    <div
      className={`flex flex-col items-${align || "center"} gap-4 shadow-[0_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] p-9 rounded-3xl`}
    >
      <div className="text-4xl">{icon}</div>
      <h3 className="text-2xl font-semibold capitalize">{title}</h3>
      <p className="text-base text-gray-500">{description}</p>
    </div>
  );
}
