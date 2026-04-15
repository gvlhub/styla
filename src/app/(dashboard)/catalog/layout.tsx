"use client";

import { SectionSubNav } from "@/components/layout/section-sub-nav";

const catalogNavItems = [
  { label: "Menu servizi", href: "/catalog/services" },
  { label: "Abbonamenti", href: "#", disabled: true },
  { label: "Prodotti", href: "#", disabled: true },
];

export default function CatalogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full">
      <SectionSubNav title="Catalogo" items={catalogNavItems} />
      <div className="flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
