"use client";

import { SectionSubNav } from "@/components/layout/section-sub-nav";

const salesNavItems = [
  { label: "Riepilogo vendite giornaliero", href: "/sales/daily-summary" },
  { label: "Appuntamenti", href: "/sales/appointments" },
  { label: "Vendite", href: "/sales/sales-list" },
  { label: "Pagamenti", href: "/sales/payments" },
];

export default function SalesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full">
      <SectionSubNav title="Vendite" items={salesNavItems} />
      <div className="flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
