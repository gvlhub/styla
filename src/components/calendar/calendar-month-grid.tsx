"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import type { Appointment } from "@/lib/types";

interface CalendarMonthGridProps {
  currentDate: Date;
  appointments: Appointment[];
  onDayClick: (date: Date) => void;
}

function getMonthDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // Start from Monday
  let startDayOfWeek = firstDay.getDay(); // 0=Sun
  if (startDayOfWeek === 0) startDayOfWeek = 7;
  startDayOfWeek -= 1; // 0=Mon

  const days: { date: Date; isCurrentMonth: boolean }[] = [];

  // Previous month padding
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    days.push({ date: d, isCurrentMonth: false });
  }

  // Current month
  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push({ date: new Date(year, month, i), isCurrentMonth: true });
  }

  // Next month padding to fill 6 rows
  while (days.length < 42) {
    const d = new Date(year, month + 1, days.length - lastDay.getDate() - startDayOfWeek + 1);
    days.push({ date: d, isCurrentMonth: false });
  }

  return days;
}

const weekDays = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

export function CalendarMonthGrid({
  currentDate,
  appointments,
  onDayClick,
}: CalendarMonthGridProps) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = useMemo(() => getMonthDays(year, month), [year, month]);

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  // Count appointments per day
  const aptCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const apt of appointments) {
      map[apt.date] = (map[apt.date] || 0) + 1;
    }
    return map;
  }, [appointments]);

  return (
    <div className="flex h-full flex-col p-4">
      <h2 className="mb-4 text-center text-lg font-semibold text-foreground">
        {currentDate.toLocaleDateString("it-IT", { month: "long", year: "numeric" })}
      </h2>

      {/* Week day headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {weekDays.map((day) => (
          <div key={day} className="py-2 text-center text-xs font-medium text-muted-foreground">
            {day}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid flex-1 grid-cols-7 gap-1">
        {days.map((day, i) => {
          const dStr = day.date.toISOString().split("T")[0];
          const isToday = dStr === todayStr;
          const aptCount = aptCountMap[dStr] || 0;

          return (
            <button
              key={i}
              onClick={() => onDayClick(day.date)}
              className={cn(
                "flex flex-col items-center justify-start rounded-lg border border-transparent p-2 text-sm transition-colors hover:border-border hover:bg-secondary/50",
                !day.isCurrentMonth && "opacity-30",
                isToday && "border-primary bg-primary/10"
              )}
            >
              <span className={cn("mb-1 text-sm font-medium", isToday ? "text-primary" : "text-foreground")}>
                {day.date.getDate()}
              </span>
              {aptCount > 0 && (
                <div className="flex items-center gap-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  <span className="text-[10px] text-muted-foreground">{aptCount}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
