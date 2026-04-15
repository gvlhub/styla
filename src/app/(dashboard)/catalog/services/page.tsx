"use client";

import { useState, useMemo } from "react";
import {
  Plus,
  Search,
  SlidersHorizontal,
  MoreHorizontal,
  Clock,
  Pencil,
  Trash2,
} from "lucide-react";
import { useSalon } from "@/lib/salon-context";
import { formatCurrency, formatDuration } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { Service, ServiceCategory } from "@/lib/types";

// ── Preset colors for categories ──────────────────────────────────────
const PRESET_COLORS = [
  { label: "Ciano", value: "#06B6D4" },
  { label: "Blu", value: "#3B82F6" },
  { label: "Viola", value: "#7C3AED" },
  { label: "Rosa", value: "#EC4899" },
  { label: "Rosso", value: "#EF4444" },
  { label: "Arancione", value: "#F97316" },
  { label: "Ambra", value: "#F59E0B" },
  { label: "Verde", value: "#10B981" },
  { label: "Lime", value: "#84CC16" },
  { label: "Grigio", value: "#6B7280" },
];

// ── Empty service form state ──────────────────────────────────────────
const EMPTY_SERVICE = {
  name: "",
  categoryId: "",
  description: "",
  price: "",
  duration: "",
};

const EMPTY_CATEGORY = {
  name: "",
  color: PRESET_COLORS[0].value,
  description: "",
};

export default function ServiceMenuPage() {
  const {
    services,
    serviceCategories,
    addService,
    updateService,
    addCategory,
  } = useSalon();

  // ── Local state ─────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );

  // Service dialog
  const [serviceDialogOpen, setServiceDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE);

  // Category dialog
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);

  // Delete confirmation
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);

  // ── Derived data ────────────────────────────────────────────────────
  const filteredServices = useMemo(() => {
    let result = services;
    if (selectedCategoryId) {
      result = result.filter((s) => s.categoryId === selectedCategoryId);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((s) => s.name.toLowerCase().includes(q));
    }
    return result;
  }, [services, selectedCategoryId, search]);

  const servicesByCategory = useMemo(() => {
    const grouped: Record<string, Service[]> = {};
    for (const svc of filteredServices) {
      if (!grouped[svc.categoryId]) grouped[svc.categoryId] = [];
      grouped[svc.categoryId].push(svc);
    }
    return grouped;
  }, [filteredServices]);

  const categoryMap = useMemo(() => {
    const map: Record<string, ServiceCategory> = {};
    for (const cat of serviceCategories) map[cat.id] = cat;
    return map;
  }, [serviceCategories]);

  // Categories to show in the list (those that have services in current filter)
  const visibleCategoryIds = useMemo(() => {
    if (selectedCategoryId) return [selectedCategoryId];
    // Show categories in the order they appear, only those with filtered services
    const ids: string[] = [];
    for (const cat of serviceCategories) {
      if (servicesByCategory[cat.id]?.length) ids.push(cat.id);
    }
    return ids;
  }, [selectedCategoryId, serviceCategories, servicesByCategory]);

  const totalServiceCount = useMemo(() => {
    return services.length;
  }, [services]);

  // ── Service dialog handlers ─────────────────────────────────────────
  function openAddService() {
    setEditingService(null);
    setServiceForm({
      ...EMPTY_SERVICE,
      categoryId: selectedCategoryId || serviceCategories[0]?.id || "",
    });
    setServiceDialogOpen(true);
  }

  function openEditService(service: Service) {
    setEditingService(service);
    setServiceForm({
      name: service.name,
      categoryId: service.categoryId,
      description: service.description || "",
      price: String(service.price),
      duration: String(service.duration),
    });
    setServiceDialogOpen(true);
  }

  function handleSaveService() {
    const price = parseFloat(serviceForm.price);
    const duration = parseInt(serviceForm.duration, 10);
    if (!serviceForm.name.trim() || !serviceForm.categoryId || isNaN(price) || isNaN(duration)) {
      return;
    }

    if (editingService) {
      updateService({
        ...editingService,
        name: serviceForm.name.trim(),
        categoryId: serviceForm.categoryId,
        description: serviceForm.description.trim() || undefined,
        price,
        duration,
      });
    } else {
      addService({
        id: `svc-${Date.now()}`,
        name: serviceForm.name.trim(),
        categoryId: serviceForm.categoryId,
        description: serviceForm.description.trim() || undefined,
        price,
        duration,
        teamMembers: [],
      });
    }
    setServiceDialogOpen(false);
  }

  // ── Category dialog handlers ────────────────────────────────────────
  function openAddCategory() {
    setCategoryForm(EMPTY_CATEGORY);
    setCategoryDialogOpen(true);
  }

  function handleSaveCategory() {
    if (!categoryForm.name.trim()) return;
    addCategory({
      id: `cat-${Date.now()}`,
      name: categoryForm.name.trim(),
      color: categoryForm.color,
      serviceCount: 0,
    });
    setCategoryDialogOpen(false);
  }

  // ── Delete handler (visual only, removes from local state via context if you add deleteService) ─
  function openDeleteConfirm(service: Service) {
    setServiceToDelete(service);
    setDeleteDialogOpen(true);
  }

  // ── Render ──────────────────────────────────────────────────────────
  return (
    <div className="flex h-full flex-col">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between border-b border-border px-6 py-5">
        <div>
          <h1 className="text-xl font-semibold text-foreground">
            Menu servizi
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Visualizza e gestisci i servizi offerti
          </p>
        </div>
        <Button onClick={openAddService}>
          <Plus className="size-4" />
          Aggiungi
        </Button>
      </div>

      {/* ── Search + Filters bar ───────────────────────────────────── */}
      <div className="flex items-center gap-3 border-b border-border px-6 py-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cerca servizi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="default">
          <SlidersHorizontal className="size-4" />
          Filtri
        </Button>
      </div>

      {/* ── Main content: sidebar + services ───────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── LEFT: Categories sidebar ─────────────────────────────── */}
        <aside className="w-64 shrink-0 overflow-y-auto border-r border-border">
          <div className="p-4">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Categorie
            </h2>

            {/* All categories */}
            <button
              onClick={() => setSelectedCategoryId(null)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors ${
                selectedCategoryId === null
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              <span>Tutte le categorie</span>
              <Badge
                variant="secondary"
                className="ml-2 min-w-[1.5rem] text-xs"
              >
                {totalServiceCount}
              </Badge>
            </button>

            {/* Individual categories */}
            <div className="mt-1 flex flex-col gap-0.5">
              {serviceCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() =>
                    setSelectedCategoryId(
                      selectedCategoryId === cat.id ? null : cat.id
                    )
                  }
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    selectedCategoryId === cat.id
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="inline-block size-2.5 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.name}
                  </span>
                  <Badge
                    variant="secondary"
                    className="ml-2 min-w-[1.5rem] text-xs"
                  >
                    {cat.serviceCount}
                  </Badge>
                </button>
              ))}
            </div>

            {/* Add category link */}
            <button
              onClick={openAddCategory}
              className="mt-4 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-primary hover:bg-primary/10 transition-colors"
            >
              <Plus className="size-4" />
              Aggiungi categoria
            </button>
          </div>
        </aside>

        {/* ── RIGHT: Services list ─────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto p-6">
          {filteredServices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="rounded-full bg-muted p-4">
                <Search className="size-6 text-muted-foreground" />
              </div>
              <h3 className="mt-4 text-sm font-medium text-foreground">
                Nessun servizio trovato
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {search
                  ? "Prova a modificare la ricerca"
                  : "Inizia aggiungendo il tuo primo servizio"}
              </p>
              {!search && (
                <Button onClick={openAddService} className="mt-4" size="sm">
                  <Plus className="size-4" />
                  Aggiungi servizio
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {visibleCategoryIds.map((catId) => {
                const cat = categoryMap[catId];
                const catServices = servicesByCategory[catId];
                if (!cat || !catServices?.length) return null;

                return (
                  <section key={catId}>
                    {/* Category header */}
                    <div className="mb-3 flex items-center gap-2">
                      <span
                        className="inline-block size-3 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <h3 className="text-sm font-semibold text-foreground">
                        {cat.name}
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        ({catServices.length})
                      </span>
                    </div>

                    {/* Service cards */}
                    <div className="flex flex-col gap-2">
                      {catServices.map((svc) => (
                        <ServiceCard
                          key={svc.id}
                          service={svc}
                          categoryColor={cat.color}
                          onEdit={() => openEditService(svc)}
                          onDelete={() => openDeleteConfirm(svc)}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* ── Service Dialog (Add / Edit) ────────────────────────────── */}
      <Dialog open={serviceDialogOpen} onOpenChange={setServiceDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingService ? "Modifica servizio" : "Nuovo servizio"}
            </DialogTitle>
            <DialogDescription>
              {editingService
                ? "Aggiorna i dettagli del servizio"
                : "Compila i campi per creare un nuovo servizio"}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            {/* Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">
                Nome servizio *
              </label>
              <Input
                placeholder="es. Taglio capelli"
                value={serviceForm.name}
                onChange={(e) =>
                  setServiceForm((f) => ({ ...f, name: e.target.value }))
                }
              />
            </div>

            {/* Category */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">
                Categoria *
              </label>
              <Select
                value={serviceForm.categoryId}
                onValueChange={(val) =>
                  setServiceForm((f) => ({ ...f, categoryId: val }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Seleziona categoria" />
                </SelectTrigger>
                <SelectContent>
                  {serviceCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      <span className="flex items-center gap-2">
                        <span
                          className="inline-block size-2.5 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Price + Duration row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">
                  Prezzo (&euro;) *
                </label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={serviceForm.price}
                  onChange={(e) =>
                    setServiceForm((f) => ({ ...f, price: e.target.value }))
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">
                  Durata (min) *
                </label>
                <Input
                  type="number"
                  min="5"
                  step="5"
                  placeholder="30"
                  value={serviceForm.duration}
                  onChange={(e) =>
                    setServiceForm((f) => ({ ...f, duration: e.target.value }))
                  }
                />
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">
                Descrizione
              </label>
              <Textarea
                placeholder="Descrizione opzionale del servizio..."
                rows={3}
                value={serviceForm.description}
                onChange={(e) =>
                  setServiceForm((f) => ({
                    ...f,
                    description: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setServiceDialogOpen(false)}
            >
              Annulla
            </Button>
            <Button
              onClick={handleSaveService}
              disabled={
                !serviceForm.name.trim() ||
                !serviceForm.categoryId ||
                !serviceForm.price ||
                !serviceForm.duration
              }
            >
              {editingService ? "Salva modifiche" : "Aggiungi"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Category Dialog ────────────────────────────────────────── */}
      <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nuova categoria</DialogTitle>
            <DialogDescription>
              Crea una nuova categoria per organizzare i tuoi servizi
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            {/* Category name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">
                Nome categoria *
              </label>
              <Input
                placeholder="es. Trattamenti viso"
                value={categoryForm.name}
                onChange={(e) =>
                  setCategoryForm((f) => ({ ...f, name: e.target.value }))
                }
              />
            </div>

            {/* Color */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">
                Colore appuntamento
              </label>
              <Select
                value={categoryForm.color}
                onValueChange={(val) =>
                  setCategoryForm((f) => ({ ...f, color: val }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRESET_COLORS.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      <span className="flex items-center gap-2">
                        <span
                          className="inline-block size-3 rounded-full"
                          style={{ backgroundColor: c.value }}
                        />
                        {c.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">
                Descrizione
              </label>
              <Textarea
                placeholder="Descrizione opzionale..."
                rows={3}
                maxLength={255}
                value={categoryForm.description}
                onChange={(e) =>
                  setCategoryForm((f) => ({
                    ...f,
                    description: e.target.value,
                  }))
                }
              />
              <span className="text-xs text-muted-foreground text-right">
                {categoryForm.description.length}/255
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCategoryDialogOpen(false)}
            >
              Annulla
            </Button>
            <Button
              onClick={handleSaveCategory}
              disabled={!categoryForm.name.trim()}
            >
              Aggiungi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirmation Dialog ─────────────────────────────── */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Elimina servizio</DialogTitle>
            <DialogDescription>
              Sei sicuro di voler eliminare &quot;{serviceToDelete?.name}&quot;?
              Questa azione non può essere annullata.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Annulla
            </Button>
            <Button
              variant="destructive"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Elimina
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Service Card Component ────────────────────────────────────────────
function ServiceCard({
  service,
  categoryColor,
  onEdit,
  onDelete,
}: {
  service: Service;
  categoryColor: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className="group flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:bg-muted/50"
      style={{ borderLeftWidth: 3, borderLeftColor: categoryColor }}
    >
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-foreground">
          {service.name}
        </span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3" />
          {formatDuration(service.duration)}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-foreground">
          {formatCurrency(service.price)}
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-xs"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="size-4" />
              Modifica
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onDelete}>
              <Trash2 className="size-4" />
              Elimina
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
