import AuthSideBar from "@/components/AuthSideBar";

export default async function LoginPage() {
  return (
    <main className="flex min-h-screen">
      <AuthSideBar />
      <section className="flex-1 flex items-center justify-center p-8">
        Login Page
      </section>
    </main>
  );
}
