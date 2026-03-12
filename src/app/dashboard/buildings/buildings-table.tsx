"use client";

import { useState, useEffect, useCallback } from "react";
import type { Building } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Mail,
  Building2,
} from "lucide-react";
import { BuildingForm } from "./building-form";
import { deleteBuilding, getBuildings } from "./actions";
import { toast } from "sonner";
import type { BuildingFormData } from "@/lib/validations";

interface BuildingsTableProps {
  initialBuildings: Building[];
  cities: string[];
  onSelectionChange?: (ids: string[]) => void;
  selectionMode?: boolean;
}

const categoryLabels: Record<string, string> = {
  BESAR: "Besar",
  SEDANG: "Sedang",
  KECIL: "Kecil",
};

const categoryBadgeVariants: Record<string, string> = {
  BESAR:
    "bg-violet-500/10 text-violet-500 border-violet-500/20 hover:bg-violet-500/20",
  SEDANG:
    "bg-blue-500/10 text-blue-500 border-blue-500/20 hover:bg-blue-500/20",
  KECIL:
    "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20",
};

const statusLabels: Record<string, string> = {
  BELUM_DIKIRIM: "Belum Dikirim",
  SUDAH_DIKIRIM: "Sudah Dikirim",
  TERTARIK: "Tertarik",
};

const statusBadgeVariants: Record<string, string> = {
  BELUM_DIKIRIM: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  SUDAH_DIKIRIM: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  TERTARIK: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

export function BuildingsTable({
  initialBuildings,
  cities,
  onSelectionChange,
  selectionMode = false,
}: BuildingsTableProps) {
  const [buildings, setBuildings] = useState<Building[]>(initialBuildings);
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("ALL");
  const [kota, setKota] = useState("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState<
    (BuildingFormData & { id: string }) | null
  >(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const fetchBuildings = useCallback(async () => {
    const result = await getBuildings({
      kategori,
      kota,
      search,
    });
    setBuildings(result);
  }, [kategori, kota, search]);

  useEffect(() => {
    fetchBuildings();
  }, [fetchBuildings]);

  useEffect(() => {
    onSelectionChange?.(selectedIds);
  }, [selectedIds, onSelectionChange]);

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus data gedung ini?")) return;
    const result = await deleteBuilding(id);
    if (result.success) {
      toast.success(result.message);
      fetchBuildings();
    } else {
      toast.error(result.message);
    }
  };

  const handleEdit = (building: Building) => {
    setEditData({
      id: building.id,
      namaGedung: building.namaGedung,
      alamatLengkap: building.alamatLengkap,
      kota: building.kota,
      kategoriGedung: building.kategoriGedung,
      contactPerson: building.contactPerson || "",
      emailGedung: building.emailGedung,
      noTelp: building.noTelp || "",
      statusPenawaran: building.statusPenawaran,
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === buildings.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(buildings.map((b) => b.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama gedung, alamat, email..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={kategori} onValueChange={setKategori}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <SelectValue placeholder="Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Kategori</SelectItem>
            <SelectItem value="BESAR">Besar</SelectItem>
            <SelectItem value="SEDANG">Sedang</SelectItem>
            <SelectItem value="KECIL">Kecil</SelectItem>
          </SelectContent>
        </Select>
        <Select value={kota} onValueChange={setKota}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <SelectValue placeholder="Kota" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Kota</SelectItem>
            {cities.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!selectionMode && (
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah
          </Button>
        )}
      </div>

      {/* Selection info */}
      {selectionMode && selectedIds.length > 0 && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/10 border border-primary/20">
          <Mail className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">
            {selectedIds.length} gedung dipilih untuk dikirim email
          </span>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              {selectionMode && (
                <TableHead className="w-12">
                  <Checkbox
                    checked={
                      buildings.length > 0 &&
                      selectedIds.length === buildings.length
                    }
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
              )}
              <TableHead>Nama Gedung</TableHead>
              <TableHead className="hidden md:table-cell">Kota</TableHead>
              <TableHead className="hidden lg:table-cell">Email</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead className="hidden sm:table-cell">Status</TableHead>
              {!selectionMode && (
                <TableHead className="w-12 text-right">Aksi</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {buildings.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={selectionMode ? 6 : 6}
                  className="text-center py-12"
                >
                  <Building2 className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">
                    Belum ada data gedung.
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              buildings.map((building) => (
                <TableRow key={building.id} className="group">
                  {selectionMode && (
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(building.id)}
                        onCheckedChange={() => toggleSelect(building.id)}
                      />
                    </TableCell>
                  )}
                  <TableCell>
                    <div>
                      <p className="font-medium">{building.namaGedung}</p>
                      <p className="text-xs text-muted-foreground truncate max-w-[250px]">
                        {building.alamatLengkap}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {building.kota}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-sm">
                    {building.emailGedung}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={categoryBadgeVariants[building.kategoriGedung]}
                    >
                      {categoryLabels[building.kategoriGedung]}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge
                      variant="outline"
                      className={statusBadgeVariants[building.statusPenawaran]}
                    >
                      {statusLabels[building.statusPenawaran]}
                    </Badge>
                  </TableCell>
                  {!selectionMode && (
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleEdit(building)}
                          >
                            <Pencil className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(building.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Hapus
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create Form */}
      <BuildingForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) fetchBuildings();
        }}
        mode="create"
      />

      {/* Edit Form */}
      {editData && (
        <BuildingForm
          open={!!editData}
          onOpenChange={(open) => {
            if (!open) {
              setEditData(null);
              fetchBuildings();
            }
          }}
          initialData={editData}
          mode="edit"
        />
      )}
    </div>
  );
}
