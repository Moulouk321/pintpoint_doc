import Logo from "@/components/Logo";

export default function Navbar() {
  return (
    <nav className="bg-background p-0.5 border-b border-black/10">
      <div className="container mx-auto py-4 flex items-center justify-between">
        <Logo />
        <div className="nav-menu">
          <ul className="flex space-x-9 items-center justify-center">
            <li>
              <a href="#features" className="text-dark text-sm font-normal">
                <img
                  src="/icons/features.svg"
                  alt="Features Icon"
                  className="inline-block w-4 h-4 mr-1 opacity-50"
                />
                Features
              </a>
            </li>
            <li>
              <a href="#how-it-works" className="text-dark text-sm font-normal">
                <img
                  src="/icons/how-it-works.svg"
                  alt="Features Icon"
                  className="inline-block w-4 h-4 mr-1"
                />
                How it Works
              </a>
            </li>
            <li>
              <a href="/login" className="text-dark  text-sm font-normal">
                Log In
              </a>
            </li>
            <li>
              <a
                href="/signup"
                className="text-background bg-foreground px-4 py-2 rounded-full text-sm font-normal"
              >
                Sign Up Free
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
