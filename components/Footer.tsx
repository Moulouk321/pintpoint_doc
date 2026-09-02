import Logo from "@/components/Logo";

export default function Footer() {
  return (
    <footer className="bg-background p-0.5 border-t border-black/10">
      <div className="container mx-auto py-4 flex items-center justify-between">
        <Logo />
        <div className="text-sm text-dark">
          &copy; {new Date().getFullYear()} PinpointDoc. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
