import Logo from "@/components/Logo";

export default function AuthSideBar() {
  return (
    <aside className="bg-second-background">
      <div className="h-full min-h-[calc(100vh-4rem)] py-24 px-16 flex flex-col justify-between gap-8">
        <Logo />
        <div className="flex flex-col gap-8">
          <p className="text-sm font-normal text-foreground/50 text-left max-w-md uppercase tracking-widest">
            Private by design
          </p>

          <h3 className="text-xl font-semibold text-dark">
            Your Documents belong to you
          </h3>

          <p className="text-sm font-normal text-foreground/50 text-left max-w-md">
            PinPointDoc keeps your knowledge secure, private, and available when
            you need it.
          </p>
        </div>
      </div>
    </aside>
  );
}
