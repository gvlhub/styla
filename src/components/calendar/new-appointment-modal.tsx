"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Search,
  Check,
  Clock,
  User,
  Plus,
  ArrowLeft,
  X,
  History,
  UserPlus,
} from "lucide-react";
import { cn, getInitials, formatCurrency, formatDuration } from "@/lib/utils";
import { useSalon } from "@/lib/salon-context";
import type { Client, Service, Appointment } from "@/lib/types";

interface NewAppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaults: {
    teamMemberId: string;
    time: string;
  } | null;
  currentDate: string;
  onSave: (appointment: Appointment) => void;
}

type ModalStep = "client" | "services";

function addMinutesToTime(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const newH = Math.floor(total / 60);
  const newM = total % 60;
  return `${newH.toString().padStart(2, "0")}:${newM.toString().padStart(2, "0")}`;
}

export function NewAppointmentModal({
  open,
  onOpenChange,
  defaults,
  currentDate,
  onSave,
}: NewAppointmentModalProps) {
  const { clients, services, serviceCategories, teamMembers, appointments } = useSalon();

  const [step, setStep] = useState<ModalStep>("client");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [selectedTeamMember, setSelectedTeamMember] = useState<string>("");
  const [clientSearch, setClientSearch] = useState("");
  const [serviceSearch, setServiceSearch] = useState("");

  // Reset state whenever the modal opens
  useEffect(() => {
    if (open) {
      setStep("client");
      setSelectedClient(null);
      setSelectedServices([]);
      setSelectedTeamMember(defaults?.teamMemberId ?? "");
      setClientSearch("");
      setServiceSearch("");
    }
  }, [open, defaults]);

  const filteredClients = useMemo(() => {
    if (!clientSearch) return clients;
    const q = clientSearch.toLowerCase();
    return clients.filter(
      (c) =>
        c.firstName.toLowerCase().includes(q) ||
        c.lastName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [clientSearch, clients]);

  const filteredServices = useMemo(() => {
    if (!serviceSearch) return services;
    const q = serviceSearch.toLowerCase();
    return services.filter((s) => s.name.toLowerCase().includes(q));
  }, [serviceSearch, services]);

  // Recent bookings for the selected client
  const recentBookings = useMemo(() => {
    if (!selectedClient || selectedClient.id === "walk-in") return [];
    return appointments
      .filter((a) => a.clientId === selectedClient.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 3);
  }, [selectedClient, appointments]);

  const assignedMember = teamMembers.find((m) => m.id === selectedTeamMember);

  const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0);
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);

  const canSave = selectedClient && selectedServices.length > 0;

  function handleSelectClient(client: Client) {
    setSelectedClient(client);
    // Auto-advance to services step
    setStep("services");
  }

  function handleToggleService(service: Service) {
    setSelectedServices((prev) => {
      const exists = prev.find((s) => s.id === service.id);
      if (exists) return prev.filter((s) => s.id !== service.id);
      return [...prev, service];
    });
  }

  function handleUseRecentBooking(booking: Appointment) {
    const svc = services.find((s) => s.id === booking.serviceId);
    if (svc && !selectedServices.find((s) => s.id === svc.id)) {
      setSelectedServices((prev) => [...prev, svc]);
    }
  }

  function handleSave() {
    if (!selectedClient || selectedServices.length === 0) return;

    const startTime = defaults?.time ?? "10:00";
    const endTime = addMinutesToTime(startTime, totalDuration);
    const memberId = selectedTeamMember || teamMembers[0].id;
    const member = teamMembers.find((m) => m.id === memberId);

    // Use the first service as main service name, combine if multiple
    const mainService = selectedServices[0];
    const serviceName =
      selectedServices.length === 1
        ? mainService.name
        : selectedServices.map((s) => s.name).join(" + ");

    const newAppointment: Appointment = {
      id: `apt-new-${Date.now()}`,
      ref: `#${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      clientId: selectedClient.id,
      clientName: `${selectedClient.firstName} ${selectedClient.lastName}`.trim(),
      serviceId: mainService.id,
      serviceName,
      teamMemberId: memberId,
      teamMemberName: member
        ? `${member.firstName} ${member.lastName}`
        : "Unknown",
      date: currentDate,
      startTime,
      endTime,
      duration: totalDuration,
      price: totalPrice,
      status: "booked",
      createdAt: new Date().toISOString(),
      createdBy: "Leon Judila",
      channel: "offline",
      paymentStatus: "unpaid",
    };

    onSave(newAppointment);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] p-0 gap-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-6 py-4 border-b border-border">
          <DialogTitle className="flex items-center gap-3">
            {step === "services" && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 -ml-1"
                onClick={() => setStep("client")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <span>Nuovo appuntamento</span>
            {defaults?.time && (
              <span className="text-sm font-normal text-muted-foreground">
                alle {defaults.time}
                {assignedMember &&
                  ` con ${assignedMember.firstName} ${assignedMember.lastName}`}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        {/* Step 1: Client selection */}
        {step === "client" && (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="shrink-0 border-b border-border p-3">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cerca cliente..."
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  className="h-9 pl-9 text-sm"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {/* Walk-in */}
              <button
                onClick={() =>
                  handleSelectClient({
                    id: "walk-in",
                    firstName: "Walk-In",
                    lastName: "",
                    email: "",
                    phone: "",
                    totalSales: 0,
                    appointmentCount: 0,
                    cancelledCount: 0,
                    noShowCount: 0,
                    createdAt: "",
                  })
                }
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-secondary/50",
                  selectedClient?.id === "walk-in" && "bg-primary/10"
                )}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
                <span className="text-sm font-medium">Walk-In</span>
                {selectedClient?.id === "walk-in" && (
                  <Check className="ml-auto h-4 w-4 text-primary" />
                )}
              </button>

              {/* Add new client button */}
              <a
                href="/clients/new"
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-secondary/50 text-primary"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                  <UserPlus className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm font-medium">Aggiungi nuovo cliente</span>
              </a>

              <div className="border-t border-border my-1" />

              {filteredClients.map((client) => (
                <button
                  key={client.id}
                  onClick={() => handleSelectClient(client)}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-secondary/50",
                    selectedClient?.id === client.id && "bg-primary/10"
                  )}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/20 text-[10px] text-primary">
                      {getInitials(client.firstName, client.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {client.firstName} {client.lastName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {client.email}
                    </p>
                  </div>
                  {selectedClient?.id === client.id && (
                    <Check className="shrink-0 h-4 w-4 text-primary" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Service selection */}
        {step === "services" && (
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Selected client bar */}
            <div className="flex items-center gap-3 border-b border-border bg-secondary/30 px-4 py-2.5">
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-primary/20 text-[9px] text-primary">
                  {selectedClient?.id === "walk-in"
                    ? "WI"
                    : getInitials(selectedClient?.firstName ?? "", selectedClient?.lastName ?? "")}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-foreground">
                {selectedClient?.firstName} {selectedClient?.lastName}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto h-6 w-6"
                onClick={() => {
                  setSelectedClient(null);
                  setStep("client");
                }}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Recent bookings */}
            {recentBookings.length > 0 && (
              <div className="border-b border-border p-3">
                <div className="flex items-center gap-1.5 mb-2">
                  <History className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">
                    Ultimi appuntamenti
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recentBookings.map((booking) => (
                    <button
                      key={booking.id}
                      onClick={() => handleUseRecentBooking(booking)}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs transition-colors hover:bg-secondary/50",
                        selectedServices.find((s) => s.id === booking.serviceId) && "border-primary bg-primary/10"
                      )}
                    >
                      <span className="font-medium text-foreground">{booking.serviceName}</span>
                      <span className="text-muted-foreground">
                        {new Date(booking.date).toLocaleDateString("it-IT", { day: "numeric", month: "short" })}
                      </span>
                      <span className="text-muted-foreground">{formatCurrency(booking.price)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Service search */}
            <div className="border-b border-border p-3">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cerca servizio..."
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  className="h-9 pl-9 text-sm"
                />
              </div>
            </div>

            {/* Services list */}
            <div className="flex-1 overflow-y-auto">
              {serviceCategories.map((cat) => {
                const catServices = filteredServices.filter(
                  (s) => s.categoryId === cat.id
                );
                if (catServices.length === 0) return null;
                return (
                  <div key={cat.id}>
                    <div className="sticky top-0 bg-background px-4 py-2">
                      <span className="text-xs font-semibold uppercase text-muted-foreground">
                        {cat.name}
                      </span>
                    </div>
                    {catServices.map((service) => {
                      const isSelected = selectedServices.some((s) => s.id === service.id);
                      return (
                        <button
                          key={service.id}
                          onClick={() => handleToggleService(service)}
                          className={cn(
                            "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-secondary/50",
                            isSelected && "bg-primary/10"
                          )}
                        >
                          <div
                            className="h-8 w-1 shrink-0 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-foreground">
                              {service.name}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {formatDuration(service.duration)}
                            </div>
                          </div>
                          <span className="shrink-0 text-sm font-medium text-foreground">
                            {formatCurrency(service.price)}
                          </span>
                          {isSelected && (
                            <Check className="shrink-0 h-4 w-4 text-primary" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Selected services pills */}
            {selectedServices.length > 0 && (
              <div className="border-t border-border bg-secondary/30 px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedServices.map((svc) => (
                    <div
                      key={svc.id}
                      className="flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/30 px-2.5 py-1 text-xs"
                    >
                      <span className="font-medium text-foreground">{svc.name}</span>
                      <span className="text-muted-foreground">{formatCurrency(svc.price)}</span>
                      <button
                        onClick={() => handleToggleService(svc)}
                        className="ml-0.5 text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <div className="ml-auto text-sm">
                    <span className="text-muted-foreground">{formatDuration(totalDuration)}</span>
                    <span className="mx-1.5 text-border">·</span>
                    <span className="font-semibold text-foreground">{formatCurrency(totalPrice)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <DialogFooter className="border-t border-border px-6 py-3">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Annulla
          </Button>
          {step === "client" && selectedClient && (
            <Button onClick={() => setStep("services")}>
              Continua
            </Button>
          )}
          {step === "services" && (
            <Button disabled={!canSave} onClick={handleSave}>
              Salva appuntamento
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
