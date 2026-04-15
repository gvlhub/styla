"use client";

import {
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Settings,
  CalendarDays,
  RefreshCw,
  Plus,
  Check,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import type { TeamMember } from "@/lib/types";
import type { CalendarViewMode } from "./calendar-view";

interface CalendarToolbarProps {
  currentDate: Date;
  viewMode: CalendarViewMode;
  onViewModeChange: (mode: CalendarViewMode) => void;
  onNavigate: (direction: number) => void;
  onToday: () => void;
  onReset: () => void;
  teamMembers: TeamMember[];
  selectedTeamMembers: string[];
  onSelectedTeamMembersChange: (ids: string[]) => void;
  onFiltersOpen: () => void;
  onSettingsOpen: () => void;
  onWaitlistOpen: () => void;
  onAddAppointment: () => void;
  onGroupAppointment: () => void;
}

const viewModeLabels: Record<CalendarViewMode, string> = {
  day: "Giorno",
  "3day": "3 Giorni",
  week: "Settimana",
  month: "Mese",
};

export function CalendarToolbar({
  currentDate,
  viewMode,
  onViewModeChange,
  onNavigate,
  onToday,
  onReset,
  teamMembers,
  selectedTeamMembers,
  onSelectedTeamMembersChange,
  onFiltersOpen,
  onSettingsOpen,
  onWaitlistOpen,
  onAddAppointment,
  onGroupAppointment,
}: CalendarToolbarProps) {
  const dateLabel = currentDate.toLocaleDateString("it-IT", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const allSelected = selectedTeamMembers.length === teamMembers.length;

  function toggleTeamMember(id: string) {
    if (selectedTeamMembers.includes(id)) {
      onSelectedTeamMembersChange(selectedTeamMembers.filter((m) => m !== id));
    } else {
      onSelectedTeamMembersChange([...selectedTeamMembers, id]);
    }
  }

  return (
    <div className="flex items-center gap-2 border-b border-border bg-background px-4 py-2">
      {/* Today + Nav */}
      <Button variant="outline" size="sm" className="h-8 text-xs" onClick={onToday}>
        Oggi
      </Button>

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onNavigate(-1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="min-w-[100px] text-center text-sm font-medium text-foreground">
          {dateLabel}
        </span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onNavigate(1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Team filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8 text-xs">
            {allSelected ? "Tutto il team" : `${selectedTeamMembers.length} selezionati`}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel className="text-xs text-muted-foreground">Membri del team</DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            checked={allSelected}
            onCheckedChange={() =>
              onSelectedTeamMembersChange(allSelected ? [] : teamMembers.map((m) => m.id))
            }
          >
            Tutto il team
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          {teamMembers.map((member) => (
            <DropdownMenuCheckboxItem
              key={member.id}
              checked={selectedTeamMembers.includes(member.id)}
              onCheckedChange={() => toggleTeamMember(member.id)}
            >
              <div className="flex items-center gap-2">
                <Avatar className="h-5 w-5">
                  <AvatarFallback className="bg-primary/20 text-[9px] text-primary">
                    {getInitials(member.firstName, member.lastName)}
                  </AvatarFallback>
                </Avatar>
                <span>
                  {member.firstName} {member.lastName}
                  {member.role === "owner" && <span className="ml-1 text-muted-foreground">(Tu)</span>}
                </span>
              </div>
            </DropdownMenuCheckboxItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => onSelectedTeamMembersChange([])} className="text-xs text-muted-foreground">
            Cancella tutto
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex-1" />

      {/* Right side buttons */}
      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={onFiltersOpen}>
        <SlidersHorizontal className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={onSettingsOpen}>
        <Settings className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={onWaitlistOpen}>
        <CalendarDays className="h-4 w-4" />
      </Button>

      {/* Reset button — resets all view params to defaults */}
      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={onReset}>
        <RefreshCw className="h-4 w-4" />
      </Button>

      {/* View mode */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8 text-xs">
            {viewModeLabels[viewMode]}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {(Object.entries(viewModeLabels) as [CalendarViewMode, string][]).map(([mode, label]) => (
            <DropdownMenuItem key={mode} onClick={() => onViewModeChange(mode)} className="flex items-center justify-between">
              {label}
              {viewMode === mode && <Check className="h-3.5 w-3.5" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Add button */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" className="h-8 bg-primary text-xs hover:bg-primary/90">
            <Plus className="mr-1 h-3.5 w-3.5" />
            Aggiungi
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onAddAppointment}>Appuntamento</DropdownMenuItem>
          <DropdownMenuItem onClick={onGroupAppointment}>
            <Users className="mr-2 h-3.5 w-3.5" />
            Appuntamento di gruppo
          </DropdownMenuItem>
          <DropdownMenuItem>Tempo bloccato</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Vendita</DropdownMenuItem>
          <DropdownMenuItem>Pagamento rapido</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
