"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  CalendarDays,
  Tag,
  SmilePlus,
  BookOpen,
  Users,
  TrendingUp,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const navItems = [
  { icon: Home, label: "Home", href: "/" },
  { icon: CalendarDays, label: "Calendario", href: "/calendar" },
  { icon: Tag, label: "Vendite", href: "/sales/daily-summary" },
  { icon: SmilePlus, label: "Clienti", href: "/clients/list" },
  { icon: BookOpen, label: "Catalogo", href: "/catalog/services" },
  { icon: Users, label: "Team", href: "/team/members" },
];

const bottomItems = [
  { icon: TrendingUp, label: "Statistiche", href: "#" },
  { icon: Settings, label: "Impostazioni", href: "#" },
];

export function Sidebar() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href.split("/").slice(0, 2).join("/"));
  }

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-[70px] flex-col items-center border-r border-border bg-sidebar py-4">
      {/* Logo */}
      <Link
        href="/"
        className="mb-6 flex h-10 items-center justify-center"
      >
        <span className="text-[20px] font-normal tracking-normal" style={{ fontFamily: "'Inter', system-ui, sans-serif", color: "#3d3d3d" }}>
          styla
        </span>
      </Link>

      {/* Main Nav */}
      <nav className="flex flex-1 flex-col items-center gap-1">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Tooltip key={item.href} delayDuration={0}>
              <TooltipTrigger asChild>
                <Link
                  href={item.href}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-sidebar-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={8}>
                {item.label}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </nav>

      {/* Bottom Nav */}
      <div className="flex flex-col items-center gap-1 pb-2">
        {bottomItems.map((item) => (
          <Tooltip key={item.label} delayDuration={0}>
            <TooltipTrigger asChild>
              <Link
                href={item.href}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-sidebar-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <item.icon className="h-5 w-5" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={8}>
              {item.label}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </aside>
  );
}
