"use client";

import { SectionSubNav } from "@/components/layout/section-sub-nav";

const clientsNavItems = [
  { label: "Lista clienti", href: "/clients/list" },
  { label: "Fedeltà clienti", href: "#", disabled: true },
];

export default function ClientsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full">
      <SectionSubNav title="Clienti" items={clientsNavItems} />
      <div className="flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
