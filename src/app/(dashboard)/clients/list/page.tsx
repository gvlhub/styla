"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Plus, Search, Star, ArrowUpDown } from "lucide-react";
import { useSalon } from "@/lib/salon-context";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type SortOption = "created_desc" | "created_asc" | "name_asc" | "name_desc" | "sales_desc";

const sortLabels: Record<SortOption, string> = {
  created_desc: "Creato il (più recente)",
  created_asc: "Creato il (meno recente)",
  name_asc: "Nome (A-Z)",
  name_desc: "Nome (Z-A)",
  sales_desc: "Vendite (più alte)",
};

export default function ClientsListPage() {
  const { clients, sales } = useSalon();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("created_desc");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Compute sales per client
  const salesByClient = useMemo(() => {
    const map: Record<string, number> = {};
    for (const sale of sales) {
      map[sale.clientId] = (map[sale.clientId] || 0) + sale.grossTotal;
    }
    return map;
  }, [sales]);

  // Filter + sort
  const filteredClients = useMemo(() => {
    let result = clients.filter((c) => {
      const q = search.toLowerCase();
      if (!q) return true;
      return (
        c.firstName.toLowerCase().includes(q) ||
        c.lastName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q)
      );
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case "created_desc":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "created_asc":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "name_asc":
          return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
        case "name_desc":
          return `${b.firstName} ${b.lastName}`.localeCompare(`${a.firstName} ${a.lastName}`);
        case "sales_desc":
          return (salesByClient[b.id] || 0) - (salesByClient[a.id] || 0);
        default:
          return 0;
      }
    });

    return result;
  }, [clients, search, sortBy, salesByClient]);

  const allSelected =
    filteredClients.length > 0 && selectedIds.size === filteredClients.length;

  function toggleAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredClients.map((c) => c.id)));
    }
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 pb-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-foreground">
              Lista clienti
            </h1>
            <Badge variant="secondary" className="text-xs">
              {clients.length}
            </Badge>
          </div>
          <Button asChild>
            <Link href="/clients/new">
              <Plus className="size-4" />
              Aggiungi
            </Link>
          </Button>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Visualizza, aggiungi e gestisci i dettagli dei clienti
        </p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 px-6 py-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Nome, email o telefono"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={sortBy}
          onValueChange={(v) => setSortBy(v as SortOption)}
        >
          <SelectTrigger className="w-[220px]">
            <ArrowUpDown className="size-4 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(sortLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="flex-1 px-6 pb-6 overflow-auto">
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="w-[40px]">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={toggleAll}
                  />
                </TableHead>
                <TableHead>Nome cliente</TableHead>
                <TableHead>Cellulare</TableHead>
                <TableHead>Recensioni</TableHead>
                <TableHead>Vendite</TableHead>
                <TableHead>Creato il</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-muted-foreground"
                  >
                    Nessun cliente trovato
                  </TableCell>
                </TableRow>
              ) : (
                filteredClients.map((client) => (
                  <TableRow
                    key={client.id}
                    data-state={selectedIds.has(client.id) ? "selected" : undefined}
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.has(client.id)}
                        onCheckedChange={() => toggleOne(client.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar size="default">
                          {client.avatar && (
                            <AvatarImage src={client.avatar} alt={client.firstName} />
                          )}
                          <AvatarFallback className="bg-violet-600/20 text-violet-400 text-xs">
                            {getInitials(client.firstName, client.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {client.firstName} {client.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {client.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {client.phone}
                    </TableCell>
                    <TableCell>
                      {client.rating ? (
                        <div className="flex items-center gap-1">
                          <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          <span className="text-sm text-foreground">
                            {client.rating.toFixed(1)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-foreground">
                      {formatCurrency(salesByClient[client.id] || client.totalSales)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(client.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
