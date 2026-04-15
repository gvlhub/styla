import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { SalonProvider } from "@/lib/salon-context";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SalonProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="ml-[70px] flex flex-1 flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    </SalonProvider>
  );
}
