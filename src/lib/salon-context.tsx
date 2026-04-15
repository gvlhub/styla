"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import {
  appointments as mockAppointments,
  clients as mockClients,
  services as mockServices,
  serviceCategories as mockCategories,
  teamMembers as mockTeamMembers,
  shifts as mockShifts,
  sales as mockSales,
  payments as mockPayments,
} from "./mock-data";
import type {
  Appointment,
  AppointmentStatus,
  Client,
  Service,
  ServiceCategory,
  TeamMember,
  Shift,
  Sale,
  Payment,
} from "./types";

interface SalonContextType {
  // Data
  appointments: Appointment[];
  clients: Client[];
  services: Service[];
  serviceCategories: ServiceCategory[];
  teamMembers: TeamMember[];
  shifts: Shift[];
  sales: Sale[];
  payments: Payment[];

  // Appointment actions
  addAppointment: (appointment: Appointment) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  updateAppointmentPayment: (id: string, paymentStatus: Appointment["paymentStatus"]) => void;

  // Client actions
  addClient: (client: Client) => void;

  // Service actions
  addService: (service: Service) => void;
  updateService: (service: Service) => void;

  // Category actions
  addCategory: (category: ServiceCategory) => void;

  // Sale & Payment actions
  addSale: (sale: Sale) => void;
  addPayment: (payment: Payment) => void;
}

const SalonContext = createContext<SalonContextType | null>(null);

export function SalonProvider({ children }: { children: ReactNode }) {
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [services, setServices] = useState<Service[]>(mockServices);
  const [serviceCategories, setServiceCategories] = useState<ServiceCategory[]>(mockCategories);
  const [teamMembers] = useState<TeamMember[]>(mockTeamMembers);
  const [shifts] = useState<Shift[]>(mockShifts);
  const [sales, setSales] = useState<Sale[]>(mockSales);
  const [payments, setPayments] = useState<Payment[]>(mockPayments);

  const addAppointment = useCallback((appointment: Appointment) => {
    setAppointments((prev) => [...prev, appointment]);
  }, []);

  const updateAppointment = useCallback((id: string, updates: Partial<Appointment>) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
  }, []);

  const updateAppointmentStatus = useCallback((id: string, status: AppointmentStatus) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
  }, []);

  const updateAppointmentPayment = useCallback(
    (id: string, paymentStatus: Appointment["paymentStatus"]) => {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, paymentStatus } : a))
      );
    },
    []
  );

  const addClient = useCallback((client: Client) => {
    setClients((prev) => [...prev, client]);
  }, []);

  const addService = useCallback((service: Service) => {
    setServices((prev) => [...prev, service]);
    setServiceCategories((prev) =>
      prev.map((cat) =>
        cat.id === service.categoryId
          ? { ...cat, serviceCount: cat.serviceCount + 1 }
          : cat
      )
    );
  }, []);

  const updateService = useCallback((service: Service) => {
    setServices((prev) => {
      const old = prev.find((s) => s.id === service.id);
      const next = prev.map((s) => (s.id === service.id ? service : s));
      // Update category counts if category changed
      if (old && old.categoryId !== service.categoryId) {
        setServiceCategories((cats) =>
          cats.map((cat) => {
            if (cat.id === old.categoryId) return { ...cat, serviceCount: cat.serviceCount - 1 };
            if (cat.id === service.categoryId) return { ...cat, serviceCount: cat.serviceCount + 1 };
            return cat;
          })
        );
      }
      return next;
    });
  }, []);

  const addCategory = useCallback((category: ServiceCategory) => {
    setServiceCategories((prev) => [...prev, category]);
  }, []);

  const addSale = useCallback((sale: Sale) => {
    setSales((prev) => [...prev, sale]);
  }, []);

  const addPayment = useCallback((payment: Payment) => {
    setPayments((prev) => [...prev, payment]);
  }, []);

  return (
    <SalonContext.Provider
      value={{
        appointments,
        clients,
        services,
        serviceCategories,
        teamMembers,
        shifts,
        sales,
        payments,
        addAppointment,
        updateAppointment,
        updateAppointmentStatus,
        updateAppointmentPayment,
        addClient,
        addService,
        updateService,
        addCategory,
        addSale,
        addPayment,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
}

export function useSalon() {
  const ctx = useContext(SalonContext);
  if (!ctx) throw new Error("useSalon must be used within SalonProvider");
  return ctx;
}
