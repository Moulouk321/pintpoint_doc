import Logo from "@/components/Logo";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import NavbarMenu from "@/components/NavbarMenu";

export default async function Navbar() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <nav className="relative bg-background p-0.5 border-b border-black/10">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Logo />

        <NavbarMenu isLoggedIn={!!user} />
      </div>
    </nav>
  );
}
