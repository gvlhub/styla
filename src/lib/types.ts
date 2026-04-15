// ==========================================
// Salon Management Software - Type Definitions
// ==========================================

// --- Team ---
export interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatar?: string;
  role: "owner" | "manager" | "employee";
  permissionLevel: "basic" | "low" | "medium" | "high";
  services: string[]; // service IDs
  rating?: number;
  reviewCount: number;
  createdAt: string;
}

// --- Clients ---
export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatar?: string;
  gender?: string;
  pronouns?: string;
  birthday?: string;
  totalSales: number;
  appointmentCount: number;
  cancelledCount: number;
  noShowCount: number;
  rating?: number;
  createdAt: string;
}

// --- Services ---
export interface ServiceCategory {
  id: string;
  name: string;
  color: string;
  serviceCount: number;
}

export interface Service {
  id: string;
  name: string;
  categoryId: string;
  duration: number; // in minutes
  price: number;
  description?: string;
  teamMembers: string[]; // team member IDs
}

// --- Appointments ---
export type AppointmentStatus =
  | "booked"
  | "confirmed"
  | "arrived"
  | "started"
  | "completed"
  | "cancelled"
  | "no_show";

export interface Appointment {
  id: string;
  ref: string;
  clientId: string;
  clientName: string;
  serviceId: string;
  serviceName: string;
  teamMemberId: string;
  teamMemberName: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  price: number;
  status: AppointmentStatus;
  createdAt: string;
  createdBy: string;
  channel: "online" | "offline";
  paymentStatus: "unpaid" | "partially_paid" | "fully_paid";
}

// --- Sales ---
export type SaleStatus = "completed" | "draft" | "refunded";

export interface Sale {
  id: string;
  saleNumber: number;
  clientId: string;
  clientName: string;
  status: SaleStatus;
  saleDate: string;
  items: SaleItem[];
  tips: number;
  grossTotal: number;
  paymentMethod: "cash" | "card" | "other";
}

export interface SaleItem {
  type: "service" | "product";
  name: string;
  quantity: number;
  price: number;
}

// --- Payments ---
export interface Payment {
  id: string;
  ref: string;
  saleId: string;
  clientName: string;
  teamMemberName: string;
  type: "sale" | "refund";
  method: "cash" | "card" | "other";
  amount: number;
  paymentDate: string;
}

// --- Shifts ---
export interface Shift {
  id: string;
  teamMemberId: string;
  date: string;
  startTime: string;
  endTime: string;
  totalHours: number;
}

// --- Notifications ---
export interface Notification {
  id: string;
  type: "booking" | "cancellation" | "reminder" | "system";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// --- DataTable ---
export interface DataTableColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (item: T) => React.ReactNode;
}

// --- Waitlist ---
export interface WaitlistEntry {
  id: string;
  clientId: string;
  clientName: string;
  serviceId: string;
  serviceName: string;
  preferredDate?: string;
  preferredTeamMember?: string;
  status: "waiting" | "expired" | "booked";
  createdAt: string;
  price: number;
}
