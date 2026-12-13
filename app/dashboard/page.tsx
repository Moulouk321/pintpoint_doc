import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import DocumentUpload from "@/components/DocumentUpload";
import IconCard from "@/components/cards/IconCard";
import IconBox from "@/components/icons/IconBox";
import styles from "./dashboard.module.css";

function StatCard({
  title,
  count,
  description,
  icon,
}: {
  title: string;
  count: number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-light-grey bg-white dark:bg-second-background p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-description">{title}</p>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-light-bg">
          {icon}
        </div>
      </div>

      <div>
        <p className="text-3xl font-semibold text-foreground">
          {count.toLocaleString()}
        </p>
        <p className="mt-1 text-xs text-description">{description}</p>
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch dashboard statistics.
  const [
    { count: totalDocuments, error: documentsError },
    { count: totalChats, error: chatsError },
    { count: readyDocuments, error: readyError },
  ] = await Promise.all([
    supabase
      .from("documents")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),

    supabase
      .from("chats")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),

    supabase
      .from("documents")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "ready"),
  ]);

  if (documentsError || chatsError || readyError) {
    console.error("Dashboard statistics error:", {
      documentsError,
      chatsError,
      readyError,
    });
  }

  return (
    <div className="w-full pb-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground">
          Welcome,{" "}
          {user.user_metadata?.full_name || user.user_metadata?.name || "there"}
          !
        </h1>

        <p className="mt-2 text-sm text-description">
          Here's an overview of your document workspace.
        </p>
      </div>

      {/* Statistics */}
      <section className="mb-12">
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 ${styles.statsCards}`}
        >
          <IconCard
            icon={
              <IconBox>
                <img
                  src="/icons/doc-icon.svg"
                  alt="Document Icon"
                  className="h-6 w-6 dark:invert"
                />
              </IconBox>
            }
            title="Total documents"
            value={totalDocuments ?? 0}
            description="Documents in your knowledge base"
            align="left"
          />

          <IconCard
            icon={
              <IconBox>
                <img
                  src="/icons/chat-icon.svg"
                  alt="Chat Icon"
                  className="h-6 w-6 dark:invert"
                />
              </IconBox>
            }
            title="Conversations"
            value={totalChats ?? 0}
            description="Your total conversations"
            align="left"
          />

          <IconCard
            icon={
              <IconBox>
                <img
                  src="/icons/ready-docs-icon.svg"
                  alt="Ready Documents Icon"
                  className="h-6 w-6 dark:invert"
                />
              </IconBox>
            }
            title="Ready documents"
            value={readyDocuments ?? 0}
            description="Documents ready to chat with"
            align="left"
          />
        </div>
      </section>

      {/* Document upload */}
      <section className="flex flex-col gap-8">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            Upload a document
          </h2>

          <p className="mt-2 text-sm text-description">
            Add files to your knowledge base. I'll help you understand.
          </p>
        </div>

        <DocumentUpload />
      </section>
    </div>
  );
}
