"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { Users } from "lucide-react";
import { cn, formatCurrency, formatDuration } from "@/lib/utils";
import type { TeamMember, Appointment, Shift, AppointmentStatus } from "@/lib/types";

interface CalendarMultiDayGridProps {
  startDate: Date;
  days: number; // 3 or 7
  appointments: Appointment[];
  shifts: Shift[];
  zoom: "small" | "medium" | "large";
  teamMembers: TeamMember[];
  groupedIds: Set<string>;
  onAppointmentClick: (appointmentId: string) => void;
}

const statusBlockColors: Record<AppointmentStatus, { bg: string; border: string }> = {
  booked: { bg: "bg-violet-500/80", border: "border-violet-400" },
  confirmed: { bg: "bg-violet-500/80", border: "border-violet-400" },
  arrived: { bg: "bg-amber-500/80", border: "border-amber-400" },
  started: { bg: "bg-emerald-500/80", border: "border-emerald-400" },
  completed: { bg: "bg-emerald-500/60", border: "border-emerald-400" },
  cancelled: { bg: "bg-red-500/60", border: "border-red-400" },
  no_show: { bg: "bg-amber-600/60", border: "border-amber-500" },
};

const SLOT_HEIGHTS: Record<string, number> = {
  small: 8,
  medium: 12,
  large: 20,
};

const START_HOUR = 0;
const END_HOUR = 24;
const TOTAL_SLOTS = (END_HOUR - START_HOUR) * 6;
const TIME_COL_WIDTH = 56;

function timeToSlotIndex(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 6 + Math.floor(m / 10);
}

function slotIndexToTime(index: number): string {
  const totalMinutes = index * 10;
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

function getDayDates(startDate: Date, numDays: number): Date[] {
  const dates: Date[] = [];
  for (let i = 0; i < numDays; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export function CalendarMultiDayGrid({
  startDate,
  days,
  appointments,
  shifts,
  zoom,
  teamMembers,
  groupedIds,
  onAppointmentClick,
}: CalendarMultiDayGridProps) {
  const slotHeight = SLOT_HEIGHTS[zoom];
  const totalGridHeight = TOTAL_SLOTS * slotHeight;
  const gridRef = useRef<HTMLDivElement>(null);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(interval);
  }, []);

  // Scroll to center on current time (or 8AM for other days)
  useEffect(() => {
    if (gridRef.current) {
      const containerHeight = gridRef.current.clientHeight;
      const currentHour = now.getHours();
      const currentMin = now.getMinutes();
      const hasToday = dayDates.some((d) => d.toISOString().split("T")[0] === todayStr);
      const targetSlot = hasToday
        ? (currentHour * 60 + currentMin) / 10
        : 8 * 6;
      const targetOffset = targetSlot * slotHeight - containerHeight / 2;
      gridRef.current.scrollTop = Math.max(0, targetOffset);
    }
  }, [slotHeight]);

  const dayDates = useMemo(() => getDayDates(startDate, days), [startDate, days]);

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  return (
    <div ref={gridRef} className="relative h-full overflow-auto">
      {/* Day headers */}
      <div className="sticky top-0 z-20 flex border-b border-border bg-background" style={{ paddingLeft: TIME_COL_WIDTH }}>
        {dayDates.map((d) => {
          const dStr = d.toISOString().split("T")[0];
          const isTodayCol = dStr === todayStr;
          return (
            <div
              key={dStr}
              className={cn(
                "flex flex-1 flex-col items-center justify-center border-l border-border py-2.5",
                isTodayCol && "bg-primary/5"
              )}
              style={{ minWidth: days <= 3 ? 200 : 120 }}
            >
              <span className="text-[10px] uppercase text-muted-foreground">
                {d.toLocaleDateString("it-IT", { weekday: "short" })}
              </span>
              <span className={cn("text-lg font-semibold", isTodayCol ? "text-primary" : "text-foreground")}>
                {d.getDate()}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {d.toLocaleDateString("it-IT", { month: "short" })}
              </span>
            </div>
          );
        })}
      </div>

      {/* Grid body */}
      <div className="relative flex" style={{ height: totalGridHeight }}>
        {/* Time column */}
        <div className="sticky left-0 z-10 shrink-0 bg-background" style={{ width: TIME_COL_WIDTH }}>
          {Array.from({ length: TOTAL_SLOTS }).map((_, i) => {
            const isHourMark = i % 6 === 0;
            return (
              <div key={i} className="relative border-b border-border/30" style={{ height: slotHeight }}>
                {isHourMark && (
                  <span className="absolute -top-2 right-2 text-[10px] text-muted-foreground">
                    {slotIndexToTime(i)}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Day columns */}
        {dayDates.map((d) => {
          const dStr = d.toISOString().split("T")[0];
          const isTodayCol = dStr === todayStr;
          const dayApts = appointments.filter((a) => a.date === dStr);

          return (
            <div
              key={dStr}
              className={cn("relative flex-1 border-l border-border", isTodayCol && "bg-primary/[0.02]")}
              style={{ minWidth: days <= 3 ? 200 : 120 }}
            >
              {/* Slot rows */}
              {Array.from({ length: TOTAL_SLOTS }).map((_, i) => (
                <div
                  key={i}
                  className={cn("border-b transition-colors", i % 6 === 0 ? "border-border/40" : "border-border/10")}
                  style={{ height: slotHeight }}
                />
              ))}

              {/* Appointment blocks */}
              {dayApts.map((apt) => {
                const startIdx = timeToSlotIndex(apt.startTime);
                const durationSlots = Math.ceil(apt.duration / 10);
                const top = startIdx * slotHeight;
                const height = durationSlots * slotHeight;
                const isGrouped = groupedIds.has(apt.id);
                const colors = statusBlockColors[apt.status] || statusBlockColors.booked;

                return (
                  <div
                    key={apt.id}
                    onClick={() => onAppointmentClick(apt.id)}
                    className={cn(
                      "absolute left-0.5 right-0.5 z-10 cursor-pointer overflow-hidden rounded-md border-l-2 px-1.5 py-0.5 shadow-sm",
                      colors.bg,
                      colors.border
                    )}
                    style={{ top, height }}
                  >
                    <div className="flex items-start justify-between">
                      <p className="truncate text-[10px] font-bold text-white">{apt.serviceName}</p>
                      {isGrouped && <Users className="h-2.5 w-2.5 shrink-0 text-white/80" />}
                    </div>
                    {height > slotHeight * 2 && (
                      <p className="truncate text-[9px] text-white/80">{apt.clientName}</p>
                    )}
                  </div>
                );
              })}

              {/* Current time red line */}
              {isTodayCol && (
                <div
                  className="pointer-events-none absolute left-0 right-0 z-30"
                  style={{ top: (now.getHours() * 60 + now.getMinutes()) / 10 * slotHeight }}
                >
                  <div className="h-[2px] bg-destructive" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
