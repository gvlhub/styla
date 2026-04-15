"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  MapPin,
  Phone,
  Settings,
  Camera,
  X,
} from "lucide-react";
import { useSalon } from "@/lib/salon-context";
import { getInitials, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const sidebarSections = [
  {
    title: "Personale",
    items: [
      { id: "profile", label: "Profilo", icon: User, active: true },
      { id: "addresses", label: "Indirizzi", icon: MapPin, active: false },
      {
        id: "emergency",
        label: "Contatti di emergenza",
        icon: Phone,
        active: false,
      },
    ],
  },
  {
    title: "Impostazioni",
    items: [
      {
        id: "settings",
        label: "Impostazioni",
        icon: Settings,
        active: false,
      },
    ],
  },
];

const months = [
  "Gennaio",
  "Febbraio",
  "Marzo",
  "Aprile",
  "Maggio",
  "Giugno",
  "Luglio",
  "Agosto",
  "Settembre",
  "Ottobre",
  "Novembre",
  "Dicembre",
];

const genderOptions = [
  { value: "male", label: "Uomo" },
  { value: "female", label: "Donna" },
  { value: "non_binary", label: "Non binario" },
  { value: "prefer_not_to_say", label: "Preferisco non dirlo" },
];

const pronounOptions = [
  { value: "he/him", label: "Lui (he/him)" },
  { value: "she/her", label: "Lei (she/her)" },
  { value: "they/them", label: "They/them" },
  { value: "prefer_not_to_say", label: "Preferisco non dirlo" },
];

export default function AddClientPage() {
  const router = useRouter();
  const { addClient } = useSalon();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthdayDay, setBirthdayDay] = useState("");
  const [birthdayMonth, setBirthdayMonth] = useState("");
  const [birthdayYear, setBirthdayYear] = useState("");
  const [gender, setGender] = useState("");
  const [pronouns, setPronouns] = useState("");
  const [notes, setNotes] = useState("");
  const [activeSection, setActiveSection] = useState("profile");

  function handleSave() {
    if (!firstName.trim() || !lastName.trim()) return;

    let birthday: string | undefined;
    if (birthdayDay && birthdayMonth) {
      const month = (months.indexOf(birthdayMonth) + 1)
        .toString()
        .padStart(2, "0");
      const day = birthdayDay.padStart(2, "0");
      const year = birthdayYear || "2000";
      birthday = `${year}-${month}-${day}`;
    }

    addClient({
      id: `cl-${Date.now()}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim() ? `+33 ${phone.trim()}` : "",
      gender: gender || undefined,
      pronouns: pronouns || undefined,
      birthday,
      totalSales: 0,
      appointmentCount: 0,
      cancelledCount: 0,
      noShowCount: 0,
      createdAt: new Date().toISOString(),
    });

    router.push("/clients/list");
  }

  return (
    <div className="flex flex-col h-full">
      {/* Sticky top bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-6 py-3">
        <h2 className="text-sm font-semibold text-foreground">
          Aggiungi un nuovo cliente
        </h2>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/clients/list")}
          >
            <X className="size-4" />
            Chiudi
          </Button>
          <Button size="sm" onClick={handleSave} disabled={!firstName.trim() || !lastName.trim()}>
            Salva
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <h1 className="text-xl font-bold text-foreground mb-6">
          Aggiungi un nuovo cliente
        </h1>

        <div className="flex gap-8">
          {/* Left sidebar */}
          <aside className="w-56 shrink-0">
            {sidebarSections.map((section) => (
              <div key={section.title} className="mb-6">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  {section.title}
                </p>
                <nav className="flex flex-col gap-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          if (item.active) setActiveSection(item.id);
                        }}
                        disabled={!item.active}
                        className={cn(
                          "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors text-left",
                          isActive
                            ? "bg-violet-600/15 text-violet-400 font-medium"
                            : item.active
                              ? "text-muted-foreground hover:bg-muted hover:text-foreground"
                              : "text-muted-foreground/50 cursor-not-allowed"
                        )}
                      >
                        <Icon className="size-4" />
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
              </div>
            ))}
          </aside>

          {/* Right form */}
          <div className="flex-1 max-w-2xl">
            <div className="rounded-lg border border-border bg-card p-6">
              {/* Avatar */}
              <div className="flex items-center gap-4 mb-8">
                <div className="relative">
                  <Avatar className="size-16">
                    <AvatarFallback className="bg-violet-600/20 text-violet-400 text-lg">
                      {firstName || lastName
                        ? getInitials(firstName || "?", lastName || "?")
                        : "?"}
                    </AvatarFallback>
                  </Avatar>
                  <button
                    type="button"
                    className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full bg-violet-600 text-white shadow-sm hover:bg-violet-700 transition-colors"
                  >
                    <Camera className="size-3" />
                  </button>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Foto profilo
                  </p>
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG o GIF. Max 2MB.
                  </p>
                </div>
              </div>

              {/* Name row */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Nome <span className="text-destructive">*</span>
                  </label>
                  <Input
                    placeholder="Nome"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Cognome <span className="text-destructive">*</span>
                  </label>
                  <Input
                    placeholder="Cognome"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              {/* Email + Phone row */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Email
                  </label>
                  <Input
                    type="email"
                    placeholder="email@esempio.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Cellulare
                  </label>
                  <div className="flex gap-2">
                    <div className="flex h-9 items-center rounded-md border border-input bg-muted/30 px-3 text-sm text-muted-foreground shrink-0">
                      +33
                    </div>
                    <Input
                      type="tel"
                      placeholder="6 12 34 56 78"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Birthday row */}
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Giorno
                  </label>
                  <Select value={birthdayDay} onValueChange={setBirthdayDay}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Giorno" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 31 }, (_, i) => (
                        <SelectItem key={i + 1} value={String(i + 1)}>
                          {i + 1}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Mese
                  </label>
                  <Select
                    value={birthdayMonth}
                    onValueChange={setBirthdayMonth}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Mese" />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Anno
                  </label>
                  <Input
                    type="number"
                    placeholder="es. 1990"
                    min={1920}
                    max={new Date().getFullYear()}
                    value={birthdayYear}
                    onChange={(e) => setBirthdayYear(e.target.value)}
                  />
                </div>
              </div>

              {/* Gender + Pronouns row */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Genere
                  </label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Seleziona genere" />
                    </SelectTrigger>
                    <SelectContent>
                      {genderOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Pronomi
                  </label>
                  <Select value={pronouns} onValueChange={setPronouns}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Seleziona pronomi" />
                    </SelectTrigger>
                    <SelectContent>
                      {pronounOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Note
                </label>
                <textarea
                  placeholder="Aggiungi note sul cliente (opzionale)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none dark:bg-input/30"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
