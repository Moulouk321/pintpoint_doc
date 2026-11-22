import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-3xl font-semibold">Welcome to PinpointDocm!</h1>

      <p className="mt-2 text-gray-500">You are logged in as {user.email}</p>
    </main>
  );
}
