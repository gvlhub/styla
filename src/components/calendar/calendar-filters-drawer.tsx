"use client";

import { useState } from "react";
import { SideDrawer } from "@/components/shared/side-drawer";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CalendarFiltersDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FilterSection {
  title: string;
  options: string[];
}

const filterSections: FilterSection[] = [
  {
    title: "Stato appuntamento",
    options: ["Prenotato", "Confermato", "Arrivato", "Iniziato", "Non presentato"],
  },
  {
    title: "Tipo",
    options: ["Tempo bloccato", "Appuntamento di gruppo", "Appuntamento singolo"],
  },
  {
    title: "Canale",
    options: ["Online", "In sede"],
  },
  {
    title: "Stato pagamento",
    options: ["Parzialmente pagato", "Completamente pagato", "Non pagato"],
  },
  {
    title: "Data creazione appuntamento",
    options: ["1h", "3h", "12h", "24h", "48h"],
  },
  {
    title: "Membro del team richiesto",
    options: ["Membro specifico richiesto", "Nessuna preferenza"],
  },
];

function AccordionSection({ section }: { section: FilterSection }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border-b border-border">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-foreground hover:bg-secondary/50"
      >
        {section.title}
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
      {expanded && (
        <div className="flex flex-col gap-2 px-4 pb-3">
          {section.options.map((opt) => (
            <label
              key={opt}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <Checkbox />
              {opt}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export function CalendarFiltersDrawer({
  open,
  onOpenChange,
}: CalendarFiltersDrawerProps) {
  return (
    <SideDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Tutti i filtri"
      footer={
        <div className="flex w-full items-center justify-between">
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            Cancella filtri
          </Button>
          <Button size="sm" onClick={() => onOpenChange(false)}>
            Applica
          </Button>
        </div>
      }
    >
      <div className="flex flex-col">
        {filterSections.map((section) => (
          <AccordionSection key={section.title} section={section} />
        ))}
      </div>
    </SideDrawer>
  );
}
