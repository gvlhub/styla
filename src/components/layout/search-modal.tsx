"use client";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CalendarDays } from "lucide-react";
import { clients, appointments } from "@/lib/mock-data";
import { getInitials } from "@/lib/utils";

interface SearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchModal({ open, onOpenChange }: SearchModalProps) {
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Cerca clienti, appuntamenti..." />
      <CommandList>
        <CommandEmpty>Nessun risultato trovato.</CommandEmpty>
        <CommandGroup heading="Clienti">
          {clients.slice(0, 5).map((client) => (
            <CommandItem key={client.id} className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary/20 text-xs text-primary">
                  {getInitials(client.firstName, client.lastName)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">
                  {client.firstName} {client.lastName}
                </p>
                <p className="text-xs text-muted-foreground">{client.email}</p>
              </div>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Prossimi appuntamenti">
          {appointments
            .filter((a) => a.status === "booked")
            .slice(0, 3)
            .map((apt) => (
              <CommandItem key={apt.id} className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-chart-1/20">
                  <CalendarDays className="h-4 w-4 text-chart-1" />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {apt.serviceName} - {apt.clientName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {apt.date} alle {apt.startTime} con {apt.teamMemberName}
                  </p>
                </div>
              </CommandItem>
            ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
