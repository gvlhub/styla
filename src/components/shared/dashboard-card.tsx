"use client";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface DashboardCardProps {
  title: string;
  subtitle?: string;
  showMenu?: boolean;
  showTimeFilter?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function DashboardCard({
  title,
  subtitle,
  showMenu = false,
  showTimeFilter = false,
  children,
  className,
}: DashboardCardProps) {
  const [timeRange, setTimeRange] = useState<"7" | "30">("7");

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-5",
        className
      )}
    >
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {showTimeFilter && (
            <div className="flex rounded-md border border-border">
              <button
                onClick={() => setTimeRange("7")}
                className={cn(
                  "px-2.5 py-1 text-xs font-medium transition-colors",
                  timeRange === "7"
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                7 giorni
              </button>
              <button
                onClick={() => setTimeRange("30")}
                className={cn(
                  "px-2.5 py-1 text-xs font-medium transition-colors",
                  timeRange === "30"
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                30 giorni
              </button>
            </div>
          )}
          {showMenu && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Vedi dettagli</DropdownMenuItem>
                <DropdownMenuItem>Esporta</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Content */}
      {children}
    </div>
  );
}
