import { ReactNode } from "react";

type StepsCardProps = {
  step: String;
  title: String;
  description: String;
  align?: "left" | "center" | "right";
};

export default function StepsCard({
  step,
  title,
  description,
  align,
}: StepsCardProps) {
  return (
    <div
      className={`flex flex-col items-${align || "center"} gap-6 p-10 rounded-3xl bg-second-background`}
    >
      <div className="text-xl font-semibold bg-foreground rounded-full w-16 h-16 flex items-center justify-center text-background">
        {step}
      </div>
      <h3 className="text-xl font-semibold capitalize text-foreground">
        {title}
      </h3>
      <p className="text-base text-gray-500">{description}</p>
    </div>
  );
}
