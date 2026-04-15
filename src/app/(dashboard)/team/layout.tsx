"use client";

import { SectionSubNav } from "@/components/layout/section-sub-nav";

const teamNavItems = [
  { label: "Membri del team", href: "/team/members" },
  { label: "Turni programmati", href: "/team/shifts" },
  { label: "Fogli presenza", href: "#", disabled: true },
  { label: "Pagamenti", href: "#", disabled: true },
];

export default function TeamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full">
      <SectionSubNav title="Team" items={teamNavItems} />
      <div className="flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
