export default function Logo() {
  return (
    <div className="flex items-center gap-1">
      <img
        src="/identity/logo-2.svg"
        alt="PinpointDoc Logo"
        className="w-[65px] h-[65px]"
      />
      <span className="font-semibold text-lg text-dark">PinpointDoc</span>
    </div>
  );
}
