"use client";

import { useState } from "react";
import { X, Plus, Users, Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn, getInitials, formatCurrency, formatDuration } from "@/lib/utils";
import type { Appointment } from "@/lib/types";

interface GroupAppointmentPanelProps {
  groupAppointments: Appointment[];
  allAppointments: Appointment[];
  groupedIds: Set<string>;
  onCreateNew: () => void;
  onSelectExisting: (appointmentId: string) => void;
  onRemove: (appointmentId: string) => void;
  onClose: () => void;
}

type PanelView = "main" | "select";

export function GroupAppointmentPanel({
  groupAppointments,
  allAppointments,
  groupedIds,
  onCreateNew,
  onSelectExisting,
  onRemove,
  onClose,
}: GroupAppointmentPanelProps) {
  const [view, setView] = useState<PanelView>("main");

  // Available appointments = ones NOT already in this group
  const availableAppointments = allAppointments.filter(
    (a) => !groupedIds.has(a.id) && a.status !== "cancelled"
  );

  const groupTotal = groupAppointments.reduce((sum, a) => sum + a.price, 0);

  return (
    <div className="flex w-[360px] shrink-0 flex-col border-l border-border bg-background">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="text-base font-semibold text-foreground">
          {view === "select" ? "Seleziona appuntamento" : "Appuntamento di gruppo"}
        </h2>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {view === "main" && (
        <>
          {/* Group appointments list */}
          <div className="flex-1 overflow-y-auto p-4">
            {groupAppointments.length === 0 ? (
              <div className="py-8 text-center">
                <Users className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Nessun appuntamento in questo gruppo.
                </p>
                <p className="text-xs text-muted-foreground">
                  Crea un nuovo appuntamento o seleziona uno esistente.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {groupAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="rounded-lg border border-border bg-card p-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/20 text-[10px] text-primary">
                            {apt.clientName.split(" ").length > 1
                              ? getInitials(apt.clientName.split(" ")[0], apt.clientName.split(" ")[1])
                              : apt.clientName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium text-foreground">
                          {apt.clientName}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-destructive"
                        onClick={() => onRemove(apt.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div>
                        <p className="text-sm text-foreground">{apt.serviceName}</p>
                        <p className="text-xs text-muted-foreground">
                          {apt.startTime} · {formatDuration(apt.duration)}
                        </p>
                      </div>
                      <span className="text-sm font-medium text-foreground">
                        {formatCurrency(apt.price)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <Button variant="outline" size="sm" className="h-7 text-xs">
                        Azioni
                      </Button>
                      <StatusBadge status="booked" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add to group */}
          <div className="border-t border-border p-4">
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                className="w-full justify-start gap-2 text-sm"
                onClick={onCreateNew}
              >
                <Plus className="h-4 w-4" />
                Crea nuovo appuntamento
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-2 text-sm"
                onClick={() => setView("select")}
                disabled={availableAppointments.length === 0}
              >
                <Check className="h-4 w-4" />
                Seleziona appuntamento esistente
              </Button>
            </div>
          </div>

          {/* Footer with total */}
          {groupAppointments.length > 0 && (
            <div className="border-t border-border p-4">
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Totale gruppo</span>
                <span className="text-base font-semibold text-foreground">
                  {formatCurrency(groupTotal)}
                </span>
              </div>
              <Button className="w-full" size="sm">
                Checkout gruppo
              </Button>
            </div>
          )}
        </>
      )}

      {/* Select existing appointment view */}
      {view === "select" && (
        <>
          <div className="flex-1 overflow-y-auto p-4">
            {availableAppointments.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Nessun appuntamento disponibile da aggiungere.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {availableAppointments.map((apt) => (
                  <button
                    key={apt.id}
                    onClick={() => {
                      onSelectExisting(apt.id);
                      setView("main");
                    }}
                    className="flex items-center gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:bg-secondary/50"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {apt.clientName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {apt.serviceName} · {apt.startTime} – {apt.endTime}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      {formatCurrency(apt.price)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="border-t border-border p-4">
            <Button variant="ghost" className="w-full" onClick={() => setView("main")}>
              Indietro
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
