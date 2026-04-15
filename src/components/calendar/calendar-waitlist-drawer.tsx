"use client";

import { useState } from "react";
import { MoreHorizontal, Plus } from "lucide-react";
import { SideDrawer } from "@/components/shared/side-drawer";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

interface CalendarWaitlistDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type WaitlistTab = "waiting" | "expired" | "booked";

export function CalendarWaitlistDrawer({
  open,
  onOpenChange,
}: CalendarWaitlistDrawerProps) {
  const [activeTab, setActiveTab] = useState<WaitlistTab>("waiting");
  const [timeFilter, setTimeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("oldest");

  const tabs: { key: WaitlistTab; label: string; count: number }[] = [
    { key: "waiting", label: "In attesa", count: 0 },
    { key: "expired", label: "Scaduti", count: 0 },
    { key: "booked", label: "Prenotato", count: 0 },
  ];

  return (
    <SideDrawer open={open} onOpenChange={onOpenChange} title="Lista d'attesa">
      {/* Header actions */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
          >
            <option value="today">Oggi</option>
            <option value="3days">3 giorni</option>
            <option value="7days">7 giorni</option>
            <option value="30days">30 giorni</option>
            <option value="all">Tutti i prossimi</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
          >
            <option value="oldest">Creazione (più vecchi)</option>
            <option value="newest">Creazione (più recenti)</option>
            <option value="price_high">Prezzo (più alto)</option>
            <option value="price_low">Prezzo (più basso)</option>
          </select>
        </div>
        <Button size="icon" variant="ghost" className="h-7 w-7">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "flex-1 border-b-2 px-3 py-2 text-center text-xs font-medium transition-colors",
              activeTab === tab.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Content */}
      <EmptyState
        icon={CalendarDays}
        title="Nessuna voce in lista d'attesa"
        description="Aggiungi clienti alla lista d'attesa quando il programma è pieno"
      />
    </SideDrawer>
  );
}
