"use client";

import { SideDrawer } from "@/components/shared/side-drawer";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CalendarSettingsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  zoom: "small" | "medium" | "large";
  onZoomChange: (zoom: "small" | "medium" | "large") => void;
  quickActions: boolean;
  onQuickActionsChange: (enabled: boolean) => void;
}

export function CalendarSettingsDrawer({
  open,
  onOpenChange,
  zoom,
  onZoomChange,
  quickActions,
  onQuickActionsChange,
}: CalendarSettingsDrawerProps) {
  const zoomLevels: ("small" | "medium" | "large")[] = [
    "small",
    "medium",
    "large",
  ];

  return (
    <SideDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Impostazioni calendario"
      footer={
        <Button className="w-full" onClick={() => onOpenChange(false)}>
          Applica modifiche
        </Button>
      }
    >
      <div className="flex flex-col gap-6 px-1">
        {/* Calendar zoom */}
        <div>
          <label className="mb-3 block text-sm font-medium text-foreground">
            Zoom calendario
          </label>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Piccolo</span>
            <div className="flex flex-1 gap-1">
              {zoomLevels.map((level) => (
                <button
                  key={level}
                  onClick={() => onZoomChange(level)}
                  className={cn(
                    "h-2 flex-1 rounded-full transition-colors",
                    zoom === level
                      ? "bg-primary"
                      : zoomLevels.indexOf(level) <= zoomLevels.indexOf(zoom)
                      ? "bg-primary/40"
                      : "bg-secondary"
                  )}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">Grande</span>
          </div>
          <p className="mt-1 text-center text-xs capitalize text-muted-foreground">
            {zoom === "small" ? "Piccolo" : zoom === "medium" ? "Medio" : "Grande"}
          </p>
        </div>

        {/* Quick actions toggle */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">
              Mostra azioni rapide sul calendario
            </p>
            <p className="text-xs text-muted-foreground">
              Aggiungi rapidamente appuntamenti o tempo bloccato cliccando su uno slot
            </p>
          </div>
          <button
            onClick={() => onQuickActionsChange(!quickActions)}
            className={cn(
              "relative h-6 w-11 shrink-0 rounded-full transition-colors",
              quickActions ? "bg-primary" : "bg-secondary"
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm",
                quickActions ? "translate-x-5" : "translate-x-0.5"
              )}
            />
          </button>
        </div>
      </div>
    </SideDrawer>
  );
}
