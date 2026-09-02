import { ReactNode } from "react";

type IconProps = {
  children: ReactNode;
};

export default function IconBox({ children }: IconProps) {
  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-light-grey">
      {children}
    </div>
  );
}
