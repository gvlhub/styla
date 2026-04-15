"use client";

import { useState, useMemo, useCallback } from "react";
import { Users } from "lucide-react";
import { CalendarToolbar } from "./calendar-toolbar";
import { CalendarDayGrid } from "./calendar-day-grid";
import { CalendarMultiDayGrid } from "./calendar-multi-day-grid";
import { CalendarMonthGrid } from "./calendar-month-grid";
import { CalendarFiltersDrawer } from "./calendar-filters-drawer";
import { CalendarSettingsDrawer } from "./calendar-settings-drawer";
import { CalendarWaitlistDrawer } from "./calendar-waitlist-drawer";
import { GroupAppointmentPanel } from "./group-appointment-panel";
import { AppointmentDetailPanel } from "./appointment-detail-panel";
import { NewAppointmentModal } from "./new-appointment-modal";
import { CheckoutPanel } from "./checkout-panel";
import { useSalon } from "@/lib/salon-context";
import type { Appointment, AppointmentStatus, Service } from "@/lib/types";

export type CalendarViewMode = "day" | "3day" | "week" | "month";

export function CalendarView() {
  const {
    appointments: allAppointments,
    teamMembers,
    shifts,
    addAppointment,
    updateAppointment,
    updateAppointmentStatus,
  } = useSalon();

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>("day");
  const [selectedTeamMembers, setSelectedTeamMembers] = useState<string[]>(
    teamMembers.map((m) => m.id)
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [calendarZoom, setCalendarZoom] = useState<"small" | "medium" | "large">("medium");
  const [quickActionsEnabled, setQuickActionsEnabled] = useState(true);

  // New appointment modal
  const [appointmentModalOpen, setAppointmentModalOpen] = useState(false);
  const [appointmentDefaults, setAppointmentDefaults] = useState<{
    teamMemberId: string;
    time: string;
  } | null>(null);

  // Group appointment state
  const [groupPanelOpen, setGroupPanelOpen] = useState(false);
  const [groupAppointmentIds, setGroupAppointmentIds] = useState<string[]>([]);
  const [isGroupCreating, setIsGroupCreating] = useState(false);
  const [persistedGroupIds, setPersistedGroupIds] = useState<string[]>([]);

  // Appointment detail panel
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);

  // Checkout panel
  const [checkoutAppointmentId, setCheckoutAppointmentId] = useState<string | null>(null);

  // Scroll reset key
  const [scrollKey, setScrollKey] = useState(0);

  const visibleTeamMembers = useMemo(
    () => teamMembers.filter((m) => selectedTeamMembers.includes(m.id)),
    [selectedTeamMembers, teamMembers]
  );

  const dateStr = currentDate.toISOString().split("T")[0];

  const dayAppointments = useMemo(
    () => allAppointments.filter((a) => a.date === dateStr),
    [dateStr, allAppointments]
  );

  const dayShifts = useMemo(
    () => shifts.filter((s) => s.date === dateStr),
    [dateStr, shifts]
  );

  function navigateDate(direction: number) {
    const newDate = new Date(currentDate);
    if (viewMode === "day") {
      newDate.setDate(newDate.getDate() + direction);
    } else if (viewMode === "3day") {
      newDate.setDate(newDate.getDate() + direction * 3);
    } else if (viewMode === "week") {
      newDate.setDate(newDate.getDate() + direction * 7);
    } else {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setCurrentDate(newDate);
    setScrollKey((k) => k + 1);
  }

  function goToToday() {
    setCurrentDate(new Date());
    setScrollKey((k) => k + 1);
  }

  function handleReset() {
    setCurrentDate(new Date());
    setViewMode("day");
    setSelectedTeamMembers(teamMembers.map((m) => m.id));
    setScrollKey((k) => k + 1);
    setSelectedAppointmentId(null);
  }

  function handleSlotClick(teamMemberId: string, time: string) {
    setAppointmentDefaults({ teamMemberId, time });
    setAppointmentModalOpen(true);
  }

  function handleSlotGroupClick(teamMemberId: string, time: string) {
    setAppointmentDefaults({ teamMemberId, time });
    handleGroupAppointment();
    setIsGroupCreating(true);
    setAppointmentModalOpen(true);
  }

  function handleAppointmentClick(appointmentId: string) {
    setSelectedAppointmentId(appointmentId);
    // Close group panel if open
    if (groupPanelOpen) {
      // Persist group IDs before closing
      setPersistedGroupIds((prev) => [...new Set([...prev, ...groupAppointmentIds])]);
      setGroupPanelOpen(false);
    }
  }

  function handleStatusChange(appointmentId: string, status: AppointmentStatus) {
    updateAppointmentStatus(appointmentId, status);
  }

  function handleAddService(appointmentId: string, service: Service) {
    const apt = allAppointments.find((a) => a.id === appointmentId);
    if (!apt) return;
    const newServiceName = apt.serviceName + " + " + service.name;
    const newPrice = apt.price + service.price;
    const newDuration = apt.duration + service.duration;
    // Compute new endTime
    const [h, m] = apt.startTime.split(":").map(Number);
    const totalMinutes = h * 60 + m + newDuration;
    const endH = Math.floor(totalMinutes / 60).toString().padStart(2, "0");
    const endM = (totalMinutes % 60).toString().padStart(2, "0");
    updateAppointment(appointmentId, {
      serviceName: newServiceName,
      price: newPrice,
      duration: newDuration,
      endTime: `${endH}:${endM}`,
    });
  }

  function handleAddAppointment() {
    setAppointmentDefaults(null);
    setAppointmentModalOpen(true);
  }

  function handleGroupAppointment() {
    setGroupPanelOpen(true);
    setGroupAppointmentIds([]);
    setSelectedAppointmentId(null);
  }

  const handleSaveAppointment = useCallback(
    (newApt: Appointment) => {
      addAppointment(newApt);
      setAppointmentModalOpen(false);
      if (isGroupCreating) {
        setGroupAppointmentIds((prev) => [...prev, newApt.id]);
        setIsGroupCreating(false);
      }
    },
    [isGroupCreating, addAppointment]
  );

  function handleGroupCreateNew() {
    setIsGroupCreating(true);
    setAppointmentDefaults(null);
    setAppointmentModalOpen(true);
  }

  function handleGroupSelectExisting(appointmentId: string) {
    setGroupAppointmentIds((prev) => [...prev, appointmentId]);
  }

  function handleGroupRemove(appointmentId: string) {
    setGroupAppointmentIds((prev) => prev.filter((id) => id !== appointmentId));
  }

  // All grouped IDs (current group + persisted)
  const allGroupedIds = useMemo(() => {
    return new Set([...groupAppointmentIds, ...persistedGroupIds]);
  }, [groupAppointmentIds, persistedGroupIds]);

  const groupAppointments = useMemo(
    () => allAppointments.filter((a) => groupAppointmentIds.includes(a.id)),
    [allAppointments, groupAppointmentIds]
  );

  const selectedAppointment = useMemo(
    () => allAppointments.find((a) => a.id === selectedAppointmentId) || null,
    [allAppointments, selectedAppointmentId]
  );

  const checkoutAppointment = useMemo(
    () => allAppointments.find((a) => a.id === checkoutAppointmentId) || null,
    [allAppointments, checkoutAppointmentId]
  );

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <CalendarToolbar
        currentDate={currentDate}
        viewMode={viewMode}
        onViewModeChange={(mode) => {
          setViewMode(mode);
          setScrollKey((k) => k + 1);
        }}
        onNavigate={navigateDate}
        onToday={goToToday}
        onReset={handleReset}
        teamMembers={teamMembers}
        selectedTeamMembers={selectedTeamMembers}
        onSelectedTeamMembersChange={setSelectedTeamMembers}
        onFiltersOpen={() => setFiltersOpen(true)}
        onSettingsOpen={() => setSettingsOpen(true)}
        onWaitlistOpen={() => setWaitlistOpen(true)}
        onAddAppointment={handleAddAppointment}
        onGroupAppointment={handleGroupAppointment}
      />

      {/* Purple banner for group mode */}
      {groupPanelOpen && (
        <div className="flex items-center gap-2 bg-violet-600 px-4 py-2 text-sm font-medium text-white">
          <Users className="h-4 w-4" />
          {isGroupCreating
            ? "Seleziona uno slot per creare un nuovo appuntamento"
            : "Seleziona un appuntamento da aggiungere al gruppo"}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-hidden">
          {viewMode === "day" && (
            <CalendarDayGrid
              key={`day-${scrollKey}`}
              date={currentDate}
              teamMembers={visibleTeamMembers}
              appointments={dayAppointments}
              shifts={dayShifts}
              zoom={calendarZoom}
              onSlotClick={handleSlotClick}
              onSlotGroupClick={handleSlotGroupClick}
              onAppointmentClick={handleAppointmentClick}
              groupedIds={allGroupedIds}
              quickActionsEnabled={quickActionsEnabled}
            />
          )}
          {(viewMode === "3day" || viewMode === "week") && (
            <CalendarMultiDayGrid
              key={`multi-${scrollKey}`}
              startDate={currentDate}
              days={viewMode === "3day" ? 3 : 7}
              appointments={allAppointments}
              shifts={shifts}
              zoom={calendarZoom}
              teamMembers={visibleTeamMembers}
              groupedIds={allGroupedIds}
              onAppointmentClick={handleAppointmentClick}
            />
          )}
          {viewMode === "month" && (
            <CalendarMonthGrid
              currentDate={currentDate}
              appointments={allAppointments}
              onDayClick={(date) => {
                setCurrentDate(date);
                setViewMode("day");
                setScrollKey((k) => k + 1);
              }}
            />
          )}
        </div>

        {/* Group appointment panel */}
        {groupPanelOpen && (
          <GroupAppointmentPanel
            groupAppointments={groupAppointments}
            allAppointments={dayAppointments}
            groupedIds={allGroupedIds}
            onCreateNew={handleGroupCreateNew}
            onSelectExisting={handleGroupSelectExisting}
            onRemove={handleGroupRemove}
            onClose={() => {
              // Persist the current group IDs
              setPersistedGroupIds((prev) => [...new Set([...prev, ...groupAppointmentIds])]);
              setGroupPanelOpen(false);
              setGroupAppointmentIds([]);
            }}
          />
        )}

        {/* Appointment detail panel */}
        {selectedAppointment && !groupPanelOpen && !checkoutAppointment && (
          <AppointmentDetailPanel
            appointment={selectedAppointment}
            isGrouped={allGroupedIds.has(selectedAppointment.id)}
            onClose={() => setSelectedAppointmentId(null)}
            onStatusChange={handleStatusChange}
            onCheckout={(id) => {
              setCheckoutAppointmentId(id);
              setSelectedAppointmentId(null);
            }}
            onRemoveFromGroup={(id) => {
              setPersistedGroupIds((prev) => prev.filter((gid) => gid !== id));
              setGroupAppointmentIds((prev) => prev.filter((gid) => gid !== id));
            }}
            onAddService={handleAddService}
          />
        )}

        {/* Checkout panel */}
        {checkoutAppointment && (
          <CheckoutPanel
            appointment={checkoutAppointment}
            onClose={() => setCheckoutAppointmentId(null)}
          />
        )}
      </div>

      <CalendarFiltersDrawer open={filtersOpen} onOpenChange={setFiltersOpen} />
      <CalendarSettingsDrawer
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        zoom={calendarZoom}
        onZoomChange={setCalendarZoom}
        quickActions={quickActionsEnabled}
        onQuickActionsChange={setQuickActionsEnabled}
      />
      <CalendarWaitlistDrawer open={waitlistOpen} onOpenChange={setWaitlistOpen} />

      <NewAppointmentModal
        open={appointmentModalOpen}
        onOpenChange={(open) => {
          setAppointmentModalOpen(open);
          if (!open) setIsGroupCreating(false);
        }}
        defaults={appointmentDefaults}
        currentDate={dateStr}
        onSave={handleSaveAppointment}
      />
    </div>
  );
}
