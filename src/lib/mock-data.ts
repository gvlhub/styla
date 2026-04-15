import type {
  TeamMember,
  Client,
  ServiceCategory,
  Service,
  Appointment,
  Sale,
  Payment,
  Shift,
  Notification,
} from "./types";

// Helper: get date string relative to today
function relativeDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split("T")[0];
}

function relativeISO(daysOffset: number, time = "10:00:00"): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return `${d.toISOString().split("T")[0]}T${time}Z`;
}

const TODAY = relativeDate(0);

// ==========================================
// Team Members
// ==========================================
export const teamMembers: TeamMember[] = [
  {
    id: "tm-1",
    firstName: "Leon",
    lastName: "Judila",
    email: "leon@salon.com",
    phone: "+33 6 12 34 56 78",
    role: "owner",
    permissionLevel: "high",
    services: ["svc-1", "svc-2", "svc-3", "svc-4", "svc-5", "svc-6"],
    rating: 4.8,
    reviewCount: 24,
    createdAt: "2025-11-15T10:00:00Z",
  },
  {
    id: "tm-2",
    firstName: "Wendy",
    lastName: "Smith",
    email: "wendy@salon.com",
    phone: "+33 6 98 76 54 32",
    role: "employee",
    permissionLevel: "medium",
    services: ["svc-1", "svc-2", "svc-3", "svc-5"],
    rating: 4.6,
    reviewCount: 18,
    createdAt: "2025-12-01T09:00:00Z",
  },
  {
    id: "tm-3",
    firstName: "Sophie",
    lastName: "Martin",
    email: "sophie@salon.com",
    phone: "+33 6 55 44 33 22",
    role: "employee",
    permissionLevel: "low",
    services: ["svc-1", "svc-3", "svc-4", "svc-6"],
    reviewCount: 0,
    createdAt: "2026-01-10T14:00:00Z",
  },
];

// ==========================================
// Clients
// ==========================================
export const clients: Client[] = [
  {
    id: "cl-1",
    firstName: "Jack",
    lastName: "Doe",
    email: "jack@example.com",
    phone: "+33 6 11 22 33 44",
    totalSales: 97,
    appointmentCount: 3,
    cancelledCount: 0,
    noShowCount: 0,
    rating: 5,
    createdAt: "2026-02-26T10:30:00Z",
  },
  {
    id: "cl-2",
    firstName: "Marie",
    lastName: "Dupont",
    email: "marie.dupont@gmail.com",
    phone: "+33 6 22 33 44 55",
    totalSales: 250,
    appointmentCount: 5,
    cancelledCount: 1,
    noShowCount: 0,
    createdAt: "2026-01-15T09:00:00Z",
  },
  {
    id: "cl-3",
    firstName: "Thomas",
    lastName: "Bernard",
    email: "thomas.b@outlook.fr",
    phone: "+33 6 33 44 55 66",
    totalSales: 40,
    appointmentCount: 1,
    cancelledCount: 0,
    noShowCount: 0,
    createdAt: "2026-02-20T16:00:00Z",
  },
  {
    id: "cl-4",
    firstName: "Emma",
    lastName: "Leroy",
    email: "emma.leroy@yahoo.fr",
    phone: "+33 6 44 55 66 77",
    gender: "female",
    pronouns: "she/her",
    birthday: "1995-03-15",
    totalSales: 385,
    appointmentCount: 8,
    cancelledCount: 0,
    noShowCount: 1,
    rating: 4.5,
    createdAt: "2025-12-05T11:00:00Z",
  },
  {
    id: "cl-5",
    firstName: "Lucas",
    lastName: "Moreau",
    email: "lucas.moreau@gmail.com",
    phone: "+33 6 55 66 77 88",
    totalSales: 120,
    appointmentCount: 3,
    cancelledCount: 1,
    noShowCount: 0,
    createdAt: "2026-01-28T13:30:00Z",
  },
];

// ==========================================
// Service Categories
// ==========================================
export const serviceCategories: ServiceCategory[] = [
  { id: "cat-1", name: "Hair & Styling", color: "#06B6D4", serviceCount: 4 },
  { id: "cat-2", name: "Color", color: "#F59E0B", serviceCount: 2 },
  { id: "cat-3", name: "Beard & Grooming", color: "#10B981", serviceCount: 2 },
];

// ==========================================
// Services
// ==========================================
export const services: Service[] = [
  {
    id: "svc-1",
    name: "Haircut",
    categoryId: "cat-1",
    duration: 45,
    price: 40,
    description: "Classic haircut with wash and styling",
    teamMembers: ["tm-1", "tm-2", "tm-3"],
  },
  {
    id: "svc-2",
    name: "Blow Dry",
    categoryId: "cat-1",
    duration: 35,
    price: 35,
    description: "Professional blow dry and styling",
    teamMembers: ["tm-1", "tm-2"],
  },
  {
    id: "svc-3",
    name: "Shampoo & Style",
    categoryId: "cat-1",
    duration: 30,
    price: 25,
    description: "Wash and style",
    teamMembers: ["tm-1", "tm-2", "tm-3"],
  },
  {
    id: "svc-4",
    name: "Balayage",
    categoryId: "cat-1",
    duration: 120,
    price: 150,
    description: "Hand-painted highlights for a natural look",
    teamMembers: ["tm-1", "tm-3"],
  },
  {
    id: "svc-5",
    name: "Hair Color",
    categoryId: "cat-2",
    duration: 75,
    price: 57,
    description: "Full hair color treatment",
    teamMembers: ["tm-1", "tm-2"],
  },
  {
    id: "svc-6",
    name: "Highlights",
    categoryId: "cat-2",
    duration: 90,
    price: 85,
    description: "Foil highlights",
    teamMembers: ["tm-1", "tm-3"],
  },
  {
    id: "svc-7",
    name: "Beard Trim",
    categoryId: "cat-3",
    duration: 20,
    price: 15,
    description: "Professional beard trimming and shaping",
    teamMembers: ["tm-1", "tm-2"],
  },
  {
    id: "svc-8",
    name: "Hot Towel Shave",
    categoryId: "cat-3",
    duration: 30,
    price: 25,
    description: "Traditional hot towel shave",
    teamMembers: ["tm-1"],
  },
];

// ==========================================
// Appointments
// ==========================================
export const appointments: Appointment[] = [
  // Today's appointments
  {
    id: "apt-1",
    ref: "#1E9A8689",
    clientId: "cl-1",
    clientName: "Jack Doe",
    serviceId: "svc-1",
    serviceName: "Haircut",
    teamMemberId: "tm-2",
    teamMemberName: "Wendy Smith",
    date: TODAY,
    startTime: "10:00",
    endTime: "10:45",
    duration: 45,
    price: 40,
    status: "confirmed",
    createdAt: relativeISO(-2, "10:30:00"),
    createdBy: "Leon Judila",
    channel: "offline",
    paymentStatus: "unpaid",
  },
  {
    id: "apt-2",
    ref: "#2B7C4A12",
    clientId: "cl-2",
    clientName: "Marie Dupont",
    serviceId: "svc-5",
    serviceName: "Hair Color",
    teamMemberId: "tm-1",
    teamMemberName: "Leon Judila",
    date: TODAY,
    startTime: "11:00",
    endTime: "12:15",
    duration: 75,
    price: 57,
    status: "booked",
    createdAt: relativeISO(-3, "14:00:00"),
    createdBy: "Marie Dupont",
    channel: "online",
    paymentStatus: "unpaid",
  },
  {
    id: "apt-3",
    ref: "#3D5E9F34",
    clientId: "cl-4",
    clientName: "Emma Leroy",
    serviceId: "svc-4",
    serviceName: "Balayage",
    teamMemberId: "tm-1",
    teamMemberName: "Leon Judila",
    date: TODAY,
    startTime: "14:00",
    endTime: "16:00",
    duration: 120,
    price: 150,
    status: "booked",
    createdAt: relativeISO(-5, "09:00:00"),
    createdBy: "Leon Judila",
    channel: "offline",
    paymentStatus: "unpaid",
  },
  {
    id: "apt-4",
    ref: "#4F2A1B56",
    clientId: "cl-3",
    clientName: "Thomas Bernard",
    serviceId: "svc-1",
    serviceName: "Haircut",
    teamMemberId: "tm-3",
    teamMemberName: "Sophie Martin",
    date: TODAY,
    startTime: "15:00",
    endTime: "15:45",
    duration: 45,
    price: 40,
    status: "booked",
    createdAt: relativeISO(-1, "11:00:00"),
    createdBy: "Thomas Bernard",
    channel: "online",
    paymentStatus: "unpaid",
  },
  {
    id: "apt-5",
    ref: "#5A8D3E78",
    clientId: "cl-5",
    clientName: "Lucas Moreau",
    serviceId: "svc-7",
    serviceName: "Beard Trim",
    teamMemberId: "tm-2",
    teamMemberName: "Wendy Smith",
    date: TODAY,
    startTime: "14:00",
    endTime: "14:20",
    duration: 20,
    price: 15,
    status: "booked",
    createdAt: relativeISO(-1, "08:00:00"),
    createdBy: "Leon Judila",
    channel: "offline",
    paymentStatus: "unpaid",
  },
  // Tomorrow
  {
    id: "apt-6",
    ref: "#6C4F2A90",
    clientId: "cl-2",
    clientName: "Marie Dupont",
    serviceId: "svc-2",
    serviceName: "Blow Dry",
    teamMemberId: "tm-1",
    teamMemberName: "Leon Judila",
    date: relativeDate(1),
    startTime: "16:00",
    endTime: "16:35",
    duration: 35,
    price: 35,
    status: "booked",
    createdAt: relativeISO(-1, "15:00:00"),
    createdBy: "Marie Dupont",
    channel: "online",
    paymentStatus: "unpaid",
  },
  // Past appointments (completed)
  {
    id: "apt-7",
    ref: "#7E1B5C12",
    clientId: "cl-4",
    clientName: "Emma Leroy",
    serviceId: "svc-1",
    serviceName: "Haircut",
    teamMemberId: "tm-2",
    teamMemberName: "Wendy Smith",
    date: relativeDate(-2),
    startTime: "10:00",
    endTime: "10:45",
    duration: 45,
    price: 40,
    status: "completed",
    createdAt: relativeISO(-4, "12:00:00"),
    createdBy: "Emma Leroy",
    channel: "online",
    paymentStatus: "fully_paid",
  },
  {
    id: "apt-8",
    ref: "#8A3D7E34",
    clientId: "cl-1",
    clientName: "Jack Doe",
    serviceId: "svc-5",
    serviceName: "Hair Color",
    teamMemberId: "tm-1",
    teamMemberName: "Leon Judila",
    date: relativeDate(-3),
    startTime: "14:00",
    endTime: "15:15",
    duration: 75,
    price: 57,
    status: "completed",
    createdAt: relativeISO(-5, "10:00:00"),
    createdBy: "Leon Judila",
    channel: "offline",
    paymentStatus: "fully_paid",
  },
  {
    id: "apt-9",
    ref: "#9B5F1A56",
    clientId: "cl-5",
    clientName: "Lucas Moreau",
    serviceId: "svc-1",
    serviceName: "Haircut",
    teamMemberId: "tm-3",
    teamMemberName: "Sophie Martin",
    date: relativeDate(2),
    startTime: "09:30",
    endTime: "10:15",
    duration: 45,
    price: 40,
    status: "booked",
    createdAt: relativeISO(-1, "16:00:00"),
    createdBy: "Lucas Moreau",
    channel: "online",
    paymentStatus: "unpaid",
  },
  {
    id: "apt-10",
    ref: "#AC7E3B78",
    clientId: "cl-4",
    clientName: "Emma Leroy",
    serviceId: "svc-6",
    serviceName: "Highlights",
    teamMemberId: "tm-1",
    teamMemberName: "Leon Judila",
    date: relativeDate(3),
    startTime: "11:00",
    endTime: "12:30",
    duration: 90,
    price: 85,
    status: "booked",
    createdAt: relativeISO(-1, "09:00:00"),
    createdBy: "Emma Leroy",
    channel: "online",
    paymentStatus: "unpaid",
  },
];

// ==========================================
// Sales
// ==========================================
export const sales: Sale[] = [
  {
    id: "sale-1",
    saleNumber: 1,
    clientId: "cl-2",
    clientName: "Marie Dupont",
    status: "completed",
    saleDate: "2026-02-25T16:35:00Z",
    items: [{ type: "service", name: "Blow Dry", quantity: 1, price: 35 }],
    tips: 0,
    grossTotal: 35,
    paymentMethod: "cash",
  },
  {
    id: "sale-2",
    saleNumber: 2,
    clientId: "cl-4",
    clientName: "Emma Leroy",
    status: "completed",
    saleDate: "2026-02-24T10:45:00Z",
    items: [{ type: "service", name: "Haircut", quantity: 1, price: 40 }],
    tips: 5,
    grossTotal: 40,
    paymentMethod: "card",
  },
  {
    id: "sale-3",
    saleNumber: 3,
    clientId: "cl-1",
    clientName: "Jack Doe",
    status: "completed",
    saleDate: "2026-02-23T15:15:00Z",
    items: [{ type: "service", name: "Hair Color", quantity: 1, price: 57 }],
    tips: 0,
    grossTotal: 57,
    paymentMethod: "cash",
  },
  {
    id: "sale-4",
    saleNumber: 4,
    clientId: "cl-5",
    clientName: "Lucas Moreau",
    status: "completed",
    saleDate: "2026-02-22T11:20:00Z",
    items: [
      { type: "service", name: "Haircut", quantity: 1, price: 40 },
      { type: "service", name: "Beard Trim", quantity: 1, price: 15 },
    ],
    tips: 3,
    grossTotal: 55,
    paymentMethod: "card",
  },
  {
    id: "sale-5",
    saleNumber: 5,
    clientId: "cl-3",
    clientName: "Thomas Bernard",
    status: "completed",
    saleDate: "2026-02-20T15:45:00Z",
    items: [{ type: "service", name: "Haircut", quantity: 1, price: 40 }],
    tips: 0,
    grossTotal: 40,
    paymentMethod: "cash",
  },
];

// ==========================================
// Payments
// ==========================================
export const payments: Payment[] = [
  {
    id: "pay-1",
    ref: "#P001",
    saleId: "sale-1",
    clientName: "Marie Dupont",
    teamMemberName: "Leon Judila",
    type: "sale",
    method: "cash",
    amount: 35,
    paymentDate: "2026-02-25T16:35:00Z",
  },
  {
    id: "pay-2",
    ref: "#P002",
    saleId: "sale-2",
    clientName: "Emma Leroy",
    teamMemberName: "Wendy Smith",
    type: "sale",
    method: "card",
    amount: 45,
    paymentDate: "2026-02-24T10:45:00Z",
  },
  {
    id: "pay-3",
    ref: "#P003",
    saleId: "sale-3",
    clientName: "Jack Doe",
    teamMemberName: "Leon Judila",
    type: "sale",
    method: "cash",
    amount: 57,
    paymentDate: "2026-02-23T15:15:00Z",
  },
  {
    id: "pay-4",
    ref: "#P004",
    saleId: "sale-4",
    clientName: "Lucas Moreau",
    teamMemberName: "Sophie Martin",
    type: "sale",
    method: "card",
    amount: 58,
    paymentDate: "2026-02-22T11:20:00Z",
  },
  {
    id: "pay-5",
    ref: "#P005",
    saleId: "sale-5",
    clientName: "Thomas Bernard",
    teamMemberName: "Leon Judila",
    type: "sale",
    method: "cash",
    amount: 40,
    paymentDate: "2026-02-20T15:45:00Z",
  },
];

// ==========================================
// Shifts (current week: Feb 23 - Mar 1)
// ==========================================
// Generate shifts for a 2-week window around today
function generateShifts(): Shift[] {
  const result: Shift[] = [];
  let id = 1;
  for (let offset = -7; offset <= 7; offset++) {
    const date = relativeDate(offset);
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const dayOfWeek = d.getDay(); // 0=Sun

    // Leon works every day except Sunday
    if (dayOfWeek !== 0) {
      const isSat = dayOfWeek === 6;
      result.push({
        id: `sh-${id++}`,
        teamMemberId: "tm-1",
        date,
        startTime: "10:00",
        endTime: isSat ? "17:00" : "19:00",
        totalHours: isSat ? 7 : 9,
      });
    }
    // Wendy works Mon-Fri
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      result.push({
        id: `sh-${id++}`,
        teamMemberId: "tm-2",
        date,
        startTime: "10:00",
        endTime: "19:00",
        totalHours: 9,
      });
    }
    // Sophie works Tue, Wed, Thu, Sat
    if ([2, 3, 4, 6].includes(dayOfWeek)) {
      const isSat = dayOfWeek === 6;
      result.push({
        id: `sh-${id++}`,
        teamMemberId: "tm-3",
        date,
        startTime: "10:00",
        endTime: isSat ? "17:00" : "19:00",
        totalHours: isSat ? 7 : 9,
      });
    }
  }
  return result;
}

export const shifts: Shift[] = generateShifts();

// ==========================================
// Notifications
// ==========================================
export const notifications: Notification[] = [
  {
    id: "notif-1",
    type: "booking",
    title: "New booking",
    message: "Marie Dupont booked a Hair Color for Thu 26 Feb at 14:00",
    read: false,
    createdAt: "2026-02-25T14:00:00Z",
  },
  {
    id: "notif-2",
    type: "booking",
    title: "New booking",
    message: "Thomas Bernard booked a Haircut for Fri 27 Feb at 15:00",
    read: false,
    createdAt: "2026-02-25T11:00:00Z",
  },
  {
    id: "notif-3",
    type: "booking",
    title: "Online booking",
    message: "Emma Leroy booked a Balayage for Fri 27 Feb at 10:00",
    read: true,
    createdAt: "2026-02-24T09:00:00Z",
  },
  {
    id: "notif-4",
    type: "reminder",
    title: "Appointment reminder",
    message: "Jack Doe has an appointment tomorrow at 12:00",
    read: true,
    createdAt: "2026-02-25T18:00:00Z",
  },
];

// ==========================================
// Dashboard Stats (computed helpers)
// ==========================================
export const dashboardStats = {
  recentSalesTotal: sales.reduce((sum, s) => sum + s.grossTotal, 0),
  recentSalesCount: sales.length,
  appointmentsValue: appointments
    .filter((a) => a.status === "completed")
    .reduce((sum, a) => sum + a.price, 0),
  upcomingAppointments: appointments.filter(
    (a) => (a.status === "booked" || a.status === "confirmed") && new Date(a.date) >= new Date(TODAY)
  ),
  topServices: [
    { name: "Haircut", thisMonth: 4, lastMonth: 0 },
    { name: "Hair Color", thisMonth: 1, lastMonth: 0 },
    { name: "Blow Dry", thisMonth: 1, lastMonth: 0 },
    { name: "Beard Trim", thisMonth: 1, lastMonth: 0 },
  ],
  salesChartData: [
    { date: "Thu 19", sales: 0, appointments: 0 },
    { date: "Fri 20", sales: 40, appointments: 1 },
    { date: "Sat 21", sales: 0, appointments: 0 },
    { date: "Sun 22", sales: 55, appointments: 1 },
    { date: "Mon 23", sales: 57, appointments: 1 },
    { date: "Tue 24", sales: 40, appointments: 1 },
    { date: "Wed 25", sales: 35, appointments: 1 },
  ],
};
