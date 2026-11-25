import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import DocumentUpload from "@/components/DocumentUpload";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // console.log("Supabase URL exists:", !!process.env.NEXT_PUBLIC_SUPABASE_URL);
  // console.log(
  //   "Supabase key exists:",
  //   !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  // );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div>
      {/* <ThemeSwitcher /> */}
      {/* <h2 className="text-3xl font-semibold">Welcome {" "}
        {user.user_metadata?.full_name || user.user_metadata?.name || "there"}!</h2> */}

      <p className="mt-2 text-gray-500 mb-16">
        Welcome,{" "}
        {user.user_metadata?.full_name || user.user_metadata?.name || "there"}!
      </p>

      <section className="flex flex-col gap-11">
        <div className="flex flex-col gap-2">
          <h3 className="text-foreground text-2xl font-semibold">
            Upload a document
          </h3>
          <p className="text-gray-500 font-normal text-base">
            Add files to your knowledge base. We'll index them for
            retrieval-augmented answers.
          </p>
        </div>

        <DocumentUpload />
      </section>
    </div>
  );
}
