// import DashboardSidebar from "@/components/DashboardSidebar";

// export default function DashboardLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   return (
//     <div className="flex max-h-screen overflow-y-hidden">
//       <DashboardSidebar />

//       {/* <main className="flex-1 p-8 bg-white flex flex-col items-center justify-center">
//         {children}
//       </main> */}
//       <main className="flex-1 min-w-0 p-8 bg-white overflow-y-auto scrollbar-none">
//         <div className="w-full max-w-5xl mx-auto h-full">{children}</div>
//       </main>
//     </div>
//   );
// }

import DashboardLayoutClient from "@/components/DashboardLayoutClient";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayoutClient>{children}</DashboardLayoutClient>;
}
