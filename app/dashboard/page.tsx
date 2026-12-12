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

  const stats = [
    {
      title: "Total documents",
      count: totalDocuments ?? 0,
      description: "Documents in your knowledge base",
      icon: (
        <svg
          className="h-5 w-5 text-foreground"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 2.75h8l5 5V21a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3.75a1 1 0 0 1 1-1Z" />
          <path d="M14 3v5h5M8 13h8M8 17h8" />
        </svg>
      ),
    },
    {
      title: "Conversations",
      count: totalChats ?? 0,
      description: "Your total conversations",
      icon: (
        <svg
          className="h-5 w-5 text-foreground"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
        </svg>
      ),
    },
    {
      title: "Ready documents",
      count: readyDocuments ?? 0,
      description: "Documents ready to chat with",
      icon: (
        <svg
          className="h-5 w-5 text-foreground"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 2.5 2.5L16 9" />
        </svg>
      ),
    },
  ];

  return (
    <div className="w-full">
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
                  className="h-6 w-6"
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
                  className="h-6 w-6"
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
                  className="h-6 w-6"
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
