// import { createClient } from '@/utils/supabase/server'
// import { cookies } from 'next/headers'

// export default async function Page() {
//   const cookieStore = await cookies()
//   const supabase = createClient(cookieStore)

//   const { data: todos } = await supabase.from('todos').select()

//   return (
//     <ul>
//       {todos?.map((todo) => (
//         <li key={todo.id}>{todo.name}</li>
//       ))}
//     </ul>
//   )
// }

import IconBox from "@/components/icons/IconBox";
import Navbar from "../components/Navbar";
import IconCard from "@/components/cards/IconCard";
import StepsCard from "@/components/cards/StepsCard";
import Footer from "@/components/Footer";

const features = [
  {
    icon: "/icons/upload.svg",
    title: "Smart Upload",
    description: `Drag and drop PDF, DOCX, or TXT files to start building your knowledge base in seconds.`,
  },
  {
    icon: "/icons/powered-chat.svg",
    title: "RAG-Powered Chat",
    description: `Ask questions naturally and receive grounded answers with page-level citations and source context.`,
  },
  {
    icon: "/icons/library.svg",
    title: "Organized Library",
    description: `Search, sort, and manage every document from one tidy workspace with clear indexing status.`,
  },
];

const steps = [
  {
    number: "1",
    title: "Upload",
    description:
      "Add your documents and let the system extract and index the content.",
  },
  {
    number: "2",
    title: "Ask",
    description:
      "Type a question in plain language and the assistant searches your knowledge base.",
  },
  {
    number: "3",
    title: "Get Cited Answers",
    description:
      "Receive concise responses with citations so users can verify every important detail.",
  },
];

export default function Home() {
  return (
    <div>
      <Navbar />

      <div>
        <main className="container mx-auto px-4 flex flex-col justify-center">
          <section className="features py-12" id="features">
            <div className="text-part max-w-full sm:max-w-3xl">
              <h3 className="text-base font-semibold uppercase text-muted-foreground tracking-[0.2rem]">
                Features
              </h3>
              <h2 className="text-3xl font-semibold mt-4">
                Everything you need to chat with your documents
              </h2>
              <p className="text-description text-base font-normal mt-2.75">
                Upload files, index them with RAG, and get cited answers from a
                clean workspace built for speed and trust.
              </p>
            </div>
            <div className="features-cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 md:gap-10 mt-12">
              {features.map((feature) => (
                <IconCard
                  key={feature.title}
                  icon={
                    <IconBox>
                      <img
                        src={feature.icon}
                        alt={feature.title}
                        className="dark:invert"
                      />
                    </IconBox>
                  }
                  title={feature.title}
                  description={feature.description}
                  align="left"
                />
              ))}
            </div>
          </section>

          <section
            className="how-it-works my-10 rounded-3xl border border-foreground/10 shadow-[0_1px_3px_0px_rgba(0,0,0,0.1)] p-10"
            id="how-it-works"
          >
            <div className="text-part max-w-full sm:max-w-3xl">
              <h3 className="text-base font-semibold uppercase text-muted-foreground tracking-[0.2rem]">
                HOW IT WORKS
              </h3>
              <h2 className="text-3xl font-semibold mt-4">
                A simple three-step workflow
              </h2>
            </div>
            <div className="steps-cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 md:gap-10 mt-12">
              {steps.map((step) => (
                <StepsCard
                  key={step.number}
                  step={step.number}
                  title={step.title}
                  description={step.description}
                />
              ))}
            </div>
          </section>

          <section className="signup bg-foreground px-10 lg:px-40 sm:px-20 py-16 rounded-3xl flex flex-col items-center justify-center gap-8 my-12">
            <h2 className="text-3xl font-semibold text-background">
              Start Chatting With Your Documents Today
            </h2>
            <p className="text-base font-normal text-background/80">
              Turn static files into an intelligent workspace with fast upload,
              grounded retrieval, and trustworthy answers.
            </p>
            <a
              href="/auth/signup"
              className="text-foreground bg-background px-4 py-2 rounded-full text-base font-semibold"
            >
              Sign Up Free
            </a>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}

// import { cookies } from "next/headers";
// import { createClient } from "@/utils/supabase/server";

// export default async function Home() {
//   const cookieStore = await cookies();
//   const supabase = createClient(cookieStore);

//   const { data, error } = await supabase
//     .from("test_connection")
//     .select("message")
//     .single();

//   if (error) {
//     return <div>Database error: {error.message}</div>;
//   }

//   return (
//     <main>
//       <h1>PostgreSQL Test</h1>
//       <p>{data.message}</p>
//     </main>
//   );
// }
