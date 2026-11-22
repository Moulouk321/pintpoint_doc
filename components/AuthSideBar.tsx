import Logo from "@/components/Logo";

export default function AuthSideBar() {
  return (
    <aside>
      <div className="flex justify-center items-center pt-8 md:hidden">
        <Logo />
      </div>
      <div className="bg-second-background h-full min-h-[calc(100vh-4rem)] py-24 px-16 flex flex-col justify-between gap-8 hidden md:flex">
        <Logo />

        <div className="central-part flex flex-col gap-4 items-center justify-center">
          <img
            src="/icons/file-upload.svg"
            alt="File Upload Icon"
            className="max-w-[95px] max-h-[95px]"
          />
          <p className="text-sm font-medium text-foreground">
            Upload. Ask. Understand.
          </p>
          <p className="text-xs font-normal text-foreground/50 text-center">
            Clear answers from the documents you trust.
          </p>
        </div>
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
