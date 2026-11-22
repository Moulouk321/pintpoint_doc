export default function Logo() {
  return (
    <div className="flex items-center gap-2">
      <img
        src="/identity/logo.svg"
        alt="PinpointDoc Logo"
        className="w-[40px] h-[40px]"
      />
      <span className="font-semibold text-lg text-dark">PinpointDoc</span>
    </div>
  );
}
