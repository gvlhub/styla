"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, Plus, CalendarPlus } from "lucide-react";
import { cn, getInitials, formatCurrency, formatDuration } from "@/lib/utils";
import { useSalon } from "@/lib/salon-context";
import type { TeamMember, Appointment, Shift, AppointmentStatus } from "@/lib/types";

const statusLabels: Record<AppointmentStatus, string> = {
  booked: "Prenotato",
  confirmed: "Confermato",
  arrived: "Arrivato",
  started: "Iniziato",
  completed: "Completato",
  cancelled: "Annullato",
  no_show: "Non presentato",
};

interface CalendarDayGridProps {
  date: Date;
  teamMembers: TeamMember[];
  appointments: Appointment[];
  shifts: Shift[];
  zoom: "small" | "medium" | "large";
  onSlotClick: (teamMemberId: string, time: string) => void;
  onSlotGroupClick?: (teamMemberId: string, time: string) => void;
  onAppointmentClick: (appointmentId: string) => void;
  groupedIds: Set<string>;
  quickActionsEnabled?: boolean;
}

const SLOT_HEIGHTS: Record<string, number> = {
  small: 10,
  medium: 16,
  large: 28,
};

const START_HOUR = 0;
const END_HOUR = 24;
const TOTAL_SLOTS = (END_HOUR - START_HOUR) * 6;
const TIME_COL_WIDTH = 56;

const statusBlockColors: Record<AppointmentStatus, { bg: string; border: string; hover: string }> = {
  booked: { bg: "bg-violet-500/80", border: "border-violet-400", hover: "hover:bg-violet-500/90" },
  confirmed: { bg: "bg-violet-500/80", border: "border-violet-400", hover: "hover:bg-violet-500/90" },
  arrived: { bg: "bg-amber-500/80", border: "border-amber-400", hover: "hover:bg-amber-500/90" },
  started: { bg: "bg-emerald-500/80", border: "border-emerald-400", hover: "hover:bg-emerald-500/90" },
  completed: { bg: "bg-emerald-500/60", border: "border-emerald-400", hover: "hover:bg-emerald-500/70" },
  cancelled: { bg: "bg-red-500/60", border: "border-red-400", hover: "hover:bg-red-500/70" },
  no_show: { bg: "bg-amber-600/60", border: "border-amber-500", hover: "hover:bg-amber-600/70" },
};

function timeToSlotIndex(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h - START_HOUR) * 6 + Math.floor(m / 10);
}

function slotIndexToTime(index: number): string {
  const totalMinutes = START_HOUR * 60 + index * 10;
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export function CalendarDayGrid({
  date,
  teamMembers,
  appointments,
  shifts,
  zoom,
  onSlotClick,
  onSlotGroupClick,
  onAppointmentClick,
  groupedIds,
  quickActionsEnabled = true,
}: CalendarDayGridProps) {
  const slotHeight = SLOT_HEIGHTS[zoom];
  const totalGridHeight = TOTAL_SLOTS * slotHeight;
  const gridRef = useRef<HTMLDivElement>(null);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(interval);
  }, []);

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const dateStr = date.toISOString().split("T")[0];
  const isToday = dateStr === todayStr;

  useEffect(() => {
    if (gridRef.current) {
      const containerHeight = gridRef.current.clientHeight;
      const currentHour = now.getHours();
      const currentMin = now.getMinutes();
      const targetSlot = isToday
        ? (currentHour * 60 + currentMin) / 10
        : 8 * 6;
      const targetOffset = targetSlot * slotHeight - containerHeight / 2;
      gridRef.current.scrollTop = Math.max(0, targetOffset);
    }
  }, [slotHeight]);

  const nowPosition = useMemo(() => {
    const h = now.getHours();
    const m = now.getMinutes();
    return ((h * 60 + m) / 10) * slotHeight;
  }, [now, slotHeight]);

  const [hoveredSlot, setHoveredSlot] = useState<{ memberId: string; slotIndex: number } | null>(null);
  const { clients } = useSalon();

  // Hover tooltip — rendered at grid level, not inside appointment block
  const [tooltip, setTooltip] = useState<{ apt: Appointment; x: number; y: number } | null>(null);
  const tooltipTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showTooltip = useCallback((apt: Appointment, el: HTMLElement) => {
    clearTimeout(tooltipTimeout.current);
    tooltipTimeout.current = setTimeout(() => {
      const rect = el.getBoundingClientRect();
      const gridRect = gridRef.current?.getBoundingClientRect();
      if (!gridRect) return;
      setTooltip({
        apt,
        x: rect.left - gridRect.left + rect.width / 2,
        y: rect.bottom - gridRect.top + (gridRef.current?.scrollTop ?? 0) + 4,
      });
    }, 200);
  }, []);

  const hideTooltip = useCallback(() => {
    clearTimeout(tooltipTimeout.current);
    setTooltip(null);
  }, []);

  // Context menu
  const [contextMenu, setContextMenu] = useState<{ memberId: string; time: string; x: number; y: number } | null>(null);

  // Close context menu on mousedown anywhere else (not click, to avoid same-event issue)
  useEffect(() => {
    if (!contextMenu) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("[data-context-menu]")) return;
      setContextMenu(null);
    };
    // Use mousedown so it doesn't conflict with the click that opened it
    setTimeout(() => {
      window.addEventListener("mousedown", handler);
    }, 0);
    return () => window.removeEventListener("mousedown", handler);
  }, [contextMenu]);

  const shiftMap = useMemo(() => {
    const map: Record<string, { start: number; end: number }> = {};
    for (const shift of shifts) {
      const startIdx = timeToSlotIndex(shift.startTime);
      const endIdx = timeToSlotIndex(shift.endTime);
      map[shift.teamMemberId] = { start: startIdx, end: endIdx };
    }
    return map;
  }, [shifts]);

  return (
    <div ref={gridRef} className="relative h-full overflow-auto">
      {/* Team member header */}
      <div className="sticky top-0 z-20 flex border-b border-border bg-background" style={{ paddingLeft: TIME_COL_WIDTH }}>
        {teamMembers.map((member) => (
          <div key={member.id} className="flex flex-1 flex-col items-center justify-center gap-1.5 border-l border-border px-3 py-3" style={{ minWidth: 180 }}>
            <Avatar className="h-11 w-11">
              <AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">
                {getInitials(member.firstName, member.lastName)}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs font-medium text-foreground truncate max-w-[140px]">
              {member.firstName} {member.lastName}
            </span>
          </div>
        ))}
      </div>

      {/* Grid body */}
      <div className="relative flex" style={{ height: totalGridHeight }}>
        {/* Time column */}
        <div className="sticky left-0 z-10 shrink-0 bg-background" style={{ width: TIME_COL_WIDTH }}>
          {Array.from({ length: TOTAL_SLOTS }).map((_, i) => {
            const isHourMark = i % 6 === 0;
            const time = slotIndexToTime(i);
            return (
              <div key={i} className="relative border-b border-border/30" style={{ height: slotHeight }}>
                {isHourMark && (
                  <span className="absolute -top-2 right-2 text-[10px] text-muted-foreground">{time}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Team member columns */}
        {teamMembers.map((member) => {
          const shift = shiftMap[member.id];
          const memberAppointments = appointments.filter((a) => a.teamMemberId === member.id);

          return (
            <div key={member.id} className="relative flex-1 border-l border-border" style={{ minWidth: 180 }}>
              {/* Slot rows */}
              {Array.from({ length: TOTAL_SLOTS }).map((_, i) => {
                const isOutsideShift = shift ? (i < shift.start || i >= shift.end) : false;
                const isHovered = hoveredSlot?.memberId === member.id && hoveredSlot?.slotIndex === i;
                const time = slotIndexToTime(i);

                return (
                  <div
                    key={i}
                    className={cn(
                      "relative cursor-pointer border-b transition-colors",
                      i % 6 === 0 ? "border-border/40" : "border-border/10",
                      isOutsideShift ? "bg-muted/20 cursor-default" : "hover:bg-primary/5",
                      isHovered && !isOutsideShift && "bg-primary/10"
                    )}
                    style={{ height: slotHeight }}
                    onMouseEnter={() => !isOutsideShift && setHoveredSlot({ memberId: member.id, slotIndex: i })}
                    onMouseLeave={() => setHoveredSlot(null)}
                    onClick={(e) => {
                      if (isOutsideShift || !quickActionsEnabled) return;
                      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                      setContextMenu({
                        memberId: member.id,
                        time,
                        x: rect.left + rect.width / 2,
                        y: rect.top + rect.height,
                      });
                    }}
                  >
                    {isHovered && !isOutsideShift && (
                      <div className="pointer-events-none absolute left-1 top-0 z-10 rounded bg-popover px-1.5 py-0.5 text-[10px] font-medium text-foreground shadow-md">
                        {time}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Appointment blocks */}
              {memberAppointments.map((apt) => {
                const startIdx = timeToSlotIndex(apt.startTime);
                const durationSlots = Math.ceil(apt.duration / 10);
                const top = startIdx * slotHeight;
                const height = durationSlots * slotHeight;
                const isGrouped = groupedIds.has(apt.id);
                const colors = statusBlockColors[apt.status] || statusBlockColors.booked;

                return (
                  <div
                    key={apt.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAppointmentClick(apt.id);
                    }}
                    onMouseEnter={(e) => showTooltip(apt, e.currentTarget)}
                    onMouseLeave={hideTooltip}
                    className={cn(
                      "absolute left-1 right-1 z-10 cursor-pointer overflow-hidden rounded-lg border-l-[3px] px-2.5 py-1.5 shadow-md transition-all hover:shadow-lg",
                      colors.bg,
                      colors.border,
                      colors.hover
                    )}
                    style={{ top, height }}
                  >
                    <div className="flex items-start justify-between">
                      <p className="truncate text-xs font-bold text-white">{apt.serviceName}</p>
                      {isGrouped && <Users className="h-3 w-3 shrink-0 text-white/80" />}
                    </div>
                    {height > slotHeight * 2 && (
                      <p className="truncate text-[11px] font-medium text-white/90">{apt.clientName}</p>
                    )}
                    {height > slotHeight * 3 && (
                      <p className="text-[10px] text-white/75">{apt.startTime} – {apt.endTime}</p>
                    )}
                    {height > slotHeight * 5 && (
                      <p className="mt-0.5 text-[10px] font-medium text-white/80">
                        {formatDuration(apt.duration)} · {formatCurrency(apt.price)}
                      </p>
                    )}
                  </div>
                );
              })}

              {/* Outside shift overlay */}
              {shift && (
                <>
                  {shift.start > 0 && (
                    <div
                      className="pointer-events-none absolute left-0 right-0 top-0"
                      style={{
                        height: shift.start * slotHeight,
                        background: "repeating-linear-gradient(135deg, transparent, transparent 4px, rgba(255,255,255,0.02) 4px, rgba(255,255,255,0.02) 8px)",
                      }}
                    />
                  )}
                  {shift.end < TOTAL_SLOTS && (
                    <div
                      className="pointer-events-none absolute left-0 right-0"
                      style={{
                        top: shift.end * slotHeight,
                        height: (TOTAL_SLOTS - shift.end) * slotHeight,
                        background: "repeating-linear-gradient(135deg, transparent, transparent 4px, rgba(255,255,255,0.02) 4px, rgba(255,255,255,0.02) 8px)",
                      }}
                    />
                  )}
                </>
              )}
            </div>
          );
        })}

        {/* Current time red line — always show on today */}
        {isToday && (
          <div className="pointer-events-none absolute left-0 right-0 z-30 flex items-center" style={{ top: nowPosition }}>
            <div className="flex items-center justify-center rounded-sm bg-destructive px-1.5 py-0.5" style={{ width: TIME_COL_WIDTH }}>
              <span className="text-[10px] font-bold text-white">
                {now.getHours().toString().padStart(2, "0")}:{now.getMinutes().toString().padStart(2, "0")}
              </span>
            </div>
            <div className="h-[2px] flex-1 bg-destructive" />
          </div>
        )}

        {/* Hover tooltip — rendered at grid level, outside appointment overflow */}
        {tooltip && (
          <div
            className="pointer-events-none absolute z-50 w-[220px] rounded-lg border border-border bg-popover p-3 shadow-xl"
            style={{ left: tooltip.x - 110, top: tooltip.y }}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-foreground">{tooltip.apt.clientName}</span>
              <span className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-medium text-white",
                statusBlockColors[tooltip.apt.status].bg
              )}>
                {statusLabels[tooltip.apt.status]}
              </span>
            </div>
            {(() => {
              const client = clients.find((c) => c.id === tooltip.apt.clientId);
              return client?.email ? (
                <p className="text-[11px] text-muted-foreground mb-1">{client.email}</p>
              ) : null;
            })()}
            <div className="space-y-0.5 text-[11px] text-muted-foreground">
              <p>Servizio: <span className="text-foreground">{tooltip.apt.serviceName}</span></p>
              <p>Durata: <span className="text-foreground">{formatDuration(tooltip.apt.duration)}</span></p>
              <p>Con: <span className="text-foreground">{tooltip.apt.teamMemberName}</span></p>
              <p>Prezzo: <span className="font-semibold text-foreground">{formatCurrency(tooltip.apt.price)}</span></p>
            </div>
          </div>
        )}
      </div>

      {/* Context menu on slot click */}
      {contextMenu && (
        <div
          data-context-menu
          className="fixed z-50 min-w-[220px] rounded-lg border border-border bg-popover p-1 shadow-xl"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-foreground hover:bg-secondary/50 transition-colors"
            onClick={() => {
              onSlotClick(contextMenu.memberId, contextMenu.time);
              setContextMenu(null);
            }}
          >
            <CalendarPlus className="h-4 w-4 text-primary" />
            Aggiungi appuntamento
          </button>
          <button
            className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-foreground hover:bg-secondary/50 transition-colors"
            onClick={() => {
              onSlotGroupClick?.(contextMenu.memberId, contextMenu.time);
              setContextMenu(null);
            }}
          >
            <Users className="h-4 w-4 text-violet-400" />
            Appuntamento di gruppo
          </button>
        </div>
      )}
    </div>
  );
}
