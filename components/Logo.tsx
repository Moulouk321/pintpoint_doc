export default function Logo() {
  return (
    <div className="flex items-center gap-1">
      <img
        src="/identity/logo.svg"
        alt="PinpointDoc Logo"
        className="w-[45px] h-[65px] dark:invert"
      />
      <span className="font-semibold text-lg text-dark">PinpointDoc</span>
    </div>
  );
}
