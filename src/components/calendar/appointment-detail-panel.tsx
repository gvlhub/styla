"use client";

import { useState } from "react";
import {
  X,
  Phone,
  Mail,
  Calendar,
  Clock,
  User,
  Plus,
  ChevronDown,
  MoreHorizontal,
  CreditCard,
  ExternalLink,
  Repeat,
  Tag,
  Search,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn, getInitials, formatCurrency, formatDuration } from "@/lib/utils";
import { useSalon } from "@/lib/salon-context";
import type { Appointment, AppointmentStatus, Service } from "@/lib/types";

interface AppointmentDetailPanelProps {
  appointment: Appointment;
  isGrouped: boolean;
  onClose: () => void;
  onStatusChange: (appointmentId: string, status: AppointmentStatus) => void;
  onCheckout?: (appointmentId: string) => void;
  onRemoveFromGroup?: (appointmentId: string) => void;
  onViewProfile?: () => void;
  onAddService?: (appointmentId: string, service: Service) => void;
}

const statusFlow: {
  key: AppointmentStatus;
  label: string;
  color: string;
  bgColor: string;
}[] = [
  { key: "booked", label: "Prenotato", color: "text-violet-400", bgColor: "bg-violet-500/15 border-violet-500/30" },
  { key: "confirmed", label: "Confermato", color: "text-violet-400", bgColor: "bg-violet-500/15 border-violet-500/30" },
  { key: "arrived", label: "Arrivato", color: "text-amber-400", bgColor: "bg-amber-500/15 border-amber-500/30" },
  { key: "started", label: "Iniziato", color: "text-emerald-400", bgColor: "bg-emerald-500/15 border-emerald-500/30" },
  { key: "completed", label: "Completato", color: "text-emerald-400", bgColor: "bg-emerald-500/15 border-emerald-500/30" },
  { key: "cancelled", label: "Annullato", color: "text-red-400", bgColor: "bg-red-500/15 border-red-500/30" },
  { key: "no_show", label: "Non presentato", color: "text-amber-400", bgColor: "bg-amber-500/15 border-amber-500/30" },
];

export function AppointmentDetailPanel({
  appointment,
  isGrouped,
  onClose,
  onStatusChange,
  onCheckout,
  onRemoveFromGroup,
  onViewProfile,
  onAddService,
}: AppointmentDetailPanelProps) {
  const { services, serviceCategories } = useSalon();
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [addServiceOpen, setAddServiceOpen] = useState(false);
  const [serviceSearch, setServiceSearch] = useState("");

  const clientNames = appointment.clientName.split(" ");
  const initials =
    clientNames.length > 1
      ? getInitials(clientNames[0], clientNames[1])
      : appointment.clientName.charAt(0);

  // Parse services from appointment name (multi-service appointments use " + ")
  const appointmentServiceNames = appointment.serviceName.split(" + ");

  const filteredServices = serviceSearch
    ? services.filter((s) => s.name.toLowerCase().includes(serviceSearch.toLowerCase()))
    : services;

  function handlePickService(service: Service) {
    onAddService?.(appointment.id, service);
    setAddServiceOpen(false);
    setServiceSearch("");
  }

  return (
    <div className="flex w-[380px] shrink-0 flex-col border-l border-border bg-background">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-foreground">Appuntamento</h2>
          <span className="text-xs text-muted-foreground">{appointment.ref}</span>
        </div>
        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <ExternalLink className="mr-2 h-3.5 w-3.5" />
                Vedi appuntamento
              </DropdownMenuItem>
              {isGrouped && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={() => setShowRemoveConfirm(true)}
                  >
                    Rimuovi dal gruppo
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Remove from group confirmation */}
      {showRemoveConfirm && (
        <div className="border-b border-border bg-destructive/5 p-4">
          <p className="mb-2 text-sm font-medium text-foreground">
            Sei sicuro di voler rimuovere questo appuntamento dal gruppo?
          </p>
          <p className="mb-3 text-xs text-muted-foreground">
            L&apos;appuntamento verrà rimosso dal gruppo e diventerà un appuntamento individuale.
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="destructive"
              className="h-7 text-xs"
              onClick={() => {
                onRemoveFromGroup?.(appointment.id);
                setShowRemoveConfirm(false);
              }}
            >
              Rimuovi
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => setShowRemoveConfirm(false)}
            >
              Annulla
            </Button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {/* Client section */}
        <div className="border-b border-border p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-11 w-11">
              <AvatarFallback className="bg-primary/20 text-sm text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">{appointment.clientName}</p>
              <button
                onClick={onViewProfile}
                className="text-xs text-primary hover:underline"
              >
                Vedi profilo
              </button>
            </div>
          </div>
        </div>

        {/* Status section */}
        <div className="border-b border-border p-4">
          <p className="mb-3 text-xs font-medium uppercase text-muted-foreground">
            Stato
          </p>
          <div className="flex flex-wrap gap-1.5">
            {statusFlow.map((status) => {
              const isActive = appointment.status === status.key;
              return (
                <button
                  key={status.key}
                  onClick={() => onStatusChange(appointment.id, status.key)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-all",
                    isActive
                      ? `${status.bgColor} ${status.color}`
                      : "border-border text-muted-foreground hover:border-border hover:bg-secondary/50"
                  )}
                >
                  {status.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Date & time */}
        <div className="border-b border-border p-4">
          <div className="flex items-center gap-3 mb-3">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-foreground">
              {new Date(appointment.date).toLocaleDateString("it-IT", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-foreground">
              {appointment.startTime} – {appointment.endTime}
            </span>
            <span className="text-xs text-muted-foreground">
              ({formatDuration(appointment.duration)})
            </span>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-foreground">
              {appointment.teamMemberName}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Repeat className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Non si ripete</span>
          </div>
        </div>

        {/* Services section */}
        <div className="border-b border-border p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-medium uppercase text-muted-foreground">
              Servizi
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-xs text-primary"
              onClick={() => setAddServiceOpen(true)}
            >
              <Plus className="mr-1 h-3 w-3" />
              Aggiungi servizio
            </Button>
          </div>
          <div className="space-y-2">
            {appointmentServiceNames.map((name, idx) => {
              const svc = services.find((s) => s.name === name.trim());
              return (
                <div key={idx} className="rounded-lg border border-border bg-card p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {name.trim()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {svc ? formatDuration(svc.duration) : formatDuration(appointment.duration)} con {appointment.teamMemberName}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-foreground">
                      {svc ? formatCurrency(svc.price) : (idx === 0 ? formatCurrency(appointment.price) : "")}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Created info */}
        <div className="p-4">
          <p className="text-xs text-muted-foreground">
            Creato il{" "}
            {new Date(appointment.createdAt).toLocaleDateString("it-IT", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
            {appointment.createdBy && ` da ${appointment.createdBy}`}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Canale: {appointment.channel === "online" ? "Online" : "In sede"}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Totale</span>
          <span className="text-lg font-bold text-foreground">
            {formatCurrency(appointment.price)}
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            size="sm"
            onClick={() => onCheckout?.(appointment.id)}
          >
            <CreditCard className="mr-1.5 h-3.5 w-3.5" />
            Paga ora
          </Button>
          <Button
            className="flex-1"
            size="sm"
            onClick={() => onCheckout?.(appointment.id)}
          >
            Checkout
          </Button>
        </div>
      </div>

      {/* Add service dialog */}
      <Dialog open={addServiceOpen} onOpenChange={setAddServiceOpen}>
        <DialogContent className="max-w-md p-0 gap-0 overflow-hidden max-h-[70vh] flex flex-col">
          <DialogHeader className="px-4 py-3 border-b border-border shrink-0">
            <DialogTitle className="text-sm">Aggiungi servizio</DialogTitle>
          </DialogHeader>
          <div className="shrink-0 border-b border-border p-3">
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
          <div className="flex-1 overflow-y-auto">
            {serviceCategories.map((cat) => {
              const catServices = filteredServices.filter((s) => s.categoryId === cat.id);
              if (catServices.length === 0) return null;
              return (
                <div key={cat.id}>
                  <div className="sticky top-0 bg-background px-4 py-2">
                    <span className="text-xs font-semibold uppercase text-muted-foreground">
                      {cat.name}
                    </span>
                  </div>
                  {catServices.map((service) => {
                    const alreadyAdded = appointmentServiceNames.some(
                      (n) => n.trim() === service.name
                    );
                    return (
                      <button
                        key={service.id}
                        disabled={alreadyAdded}
                        onClick={() => handlePickService(service)}
                        className={cn(
                          "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors",
                          alreadyAdded
                            ? "opacity-40 cursor-not-allowed"
                            : "hover:bg-secondary/50"
                        )}
                      >
                        <div
                          className="h-8 w-1 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground">{service.name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {formatDuration(service.duration)}
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-medium text-foreground">
                          {formatCurrency(service.price)}
                        </span>
                        {alreadyAdded && (
                          <Check className="shrink-0 h-4 w-4 text-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
