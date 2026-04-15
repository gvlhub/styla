"use client";

import { useState } from "react";
import {
  X,
  CreditCard,
  Banknote,
  Check,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, formatCurrency } from "@/lib/utils";
import { useSalon } from "@/lib/salon-context";
import type { Appointment } from "@/lib/types";

interface CheckoutPanelProps {
  appointment: Appointment;
  onClose: () => void;
}

type CheckoutStep = "summary" | "payment";
type PaymentMethod = "cash" | "card";

export function CheckoutPanel({ appointment, onClose }: CheckoutPanelProps) {
  const { updateAppointmentStatus, updateAppointmentPayment, addSale, addPayment } = useSalon();

  const [step, setStep] = useState<CheckoutStep>("summary");
  const [tip, setTip] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [amountPaid, setAmountPaid] = useState("");
  const [completed, setCompleted] = useState(false);

  const tipAmount = parseFloat(tip) || 0;
  const total = appointment.price + tipAmount;

  function handleContinueToPayment() {
    setStep("payment");
    setAmountPaid(total.toString());
  }

  function handlePayNow() {
    if (!paymentMethod) return;

    const saleId = `sale-${Date.now()}`;
    const paymentId = `pay-${Date.now()}`;

    addSale({
      id: saleId,
      saleNumber: Date.now(),
      clientId: appointment.clientId,
      clientName: appointment.clientName,
      status: "completed",
      saleDate: new Date().toISOString(),
      items: [
        {
          type: "service",
          name: appointment.serviceName,
          quantity: 1,
          price: appointment.price,
        },
      ],
      tips: tipAmount,
      grossTotal: appointment.price,
      paymentMethod,
    });

    addPayment({
      id: paymentId,
      ref: `#P${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      saleId,
      clientName: appointment.clientName,
      teamMemberName: appointment.teamMemberName,
      type: "sale",
      method: paymentMethod,
      amount: parseFloat(amountPaid) || total,
      paymentDate: new Date().toISOString(),
    });

    updateAppointmentStatus(appointment.id, "completed");
    updateAppointmentPayment(appointment.id, "fully_paid");
    setCompleted(true);
  }

  if (completed) {
    return (
      <div className="flex w-[380px] shrink-0 flex-col border-l border-border bg-background">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-base font-semibold text-foreground">Checkout</h2>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20">
            <Check className="h-8 w-8 text-emerald-400" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Pagamento registrato</h3>
          <p className="text-center text-sm text-muted-foreground">
            {formatCurrency(parseFloat(amountPaid) || total)} pagato da {appointment.clientName} via {paymentMethod === "cash" ? "contanti" : "carta"}
          </p>
          <Button className="mt-4" onClick={onClose}>
            Chiudi
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-[380px] shrink-0 flex-col border-l border-border bg-background">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          {step === "payment" && (
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setStep("summary")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <h2 className="text-base font-semibold text-foreground">
            {step === "summary" ? "Checkout" : "Pagamento"}
          </h2>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {step === "summary" && (
          <>
            {/* Client */}
            <div className="border-b border-border p-4">
              <p className="text-xs font-medium uppercase text-muted-foreground mb-2">Cliente</p>
              <p className="text-sm font-semibold text-foreground">{appointment.clientName}</p>
            </div>

            {/* Services */}
            <div className="border-b border-border p-4">
              <p className="text-xs font-medium uppercase text-muted-foreground mb-3">Servizi</p>
              <div className="rounded-lg border border-border bg-card p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">{appointment.serviceName}</p>
                    <p className="text-xs text-muted-foreground">
                      con {appointment.teamMemberName}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    {formatCurrency(appointment.price)}
                  </span>
                </div>
              </div>
            </div>

            {/* Tip */}
            <div className="border-b border-border p-4">
              <p className="text-xs font-medium uppercase text-muted-foreground mb-2">Mancia</p>
              <div className="relative">
                <span className="absolute left-3 top-2 text-sm text-muted-foreground">€</span>
                <Input
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="0.00"
                  value={tip}
                  onChange={(e) => setTip(e.target.value)}
                  className="h-9 pl-8 text-sm"
                />
              </div>
            </div>
          </>
        )}

        {step === "payment" && (
          <>
            {/* Payment method */}
            <div className="border-b border-border p-4">
              <p className="text-xs font-medium uppercase text-muted-foreground mb-3">
                Metodo di pagamento
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPaymentMethod("cash")}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all",
                    paymentMethod === "cash"
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-border hover:bg-secondary/50"
                  )}
                >
                  <Banknote className={cn("h-6 w-6", paymentMethod === "cash" ? "text-primary" : "text-muted-foreground")} />
                  <span className={cn("text-sm font-medium", paymentMethod === "cash" ? "text-primary" : "text-muted-foreground")}>
                    Contanti
                  </span>
                </button>
                <button
                  onClick={() => setPaymentMethod("card")}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all",
                    paymentMethod === "card"
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-border hover:bg-secondary/50"
                  )}
                >
                  <CreditCard className={cn("h-6 w-6", paymentMethod === "card" ? "text-primary" : "text-muted-foreground")} />
                  <span className={cn("text-sm font-medium", paymentMethod === "card" ? "text-primary" : "text-muted-foreground")}>
                    Carta
                  </span>
                </button>
              </div>
            </div>

            {/* Amount */}
            <div className="border-b border-border p-4">
              <p className="text-xs font-medium uppercase text-muted-foreground mb-2">
                Importo pagato
              </p>
              <div className="relative">
                <span className="absolute left-3 top-2 text-sm text-muted-foreground">€</span>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  className="h-9 pl-8 text-sm"
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Totale</span>
          <span className="text-lg font-bold text-foreground">{formatCurrency(total)}</span>
        </div>
        {tipAmount > 0 && (
          <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
            <span>di cui mancia</span>
            <span>{formatCurrency(tipAmount)}</span>
          </div>
        )}
        {step === "summary" ? (
          <Button className="w-full" onClick={handleContinueToPayment}>
            Continua al pagamento
          </Button>
        ) : (
          <Button
            className="w-full"
            disabled={!paymentMethod}
            onClick={handlePayNow}
          >
            Paga ora
          </Button>
        )}
      </div>
    </div>
  );
}
