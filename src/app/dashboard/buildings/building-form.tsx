"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { buildingSchema, type BuildingFormData } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createBuilding, updateBuilding, type ActionResult } from "./actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useState } from "react";

interface BuildingFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: BuildingFormData & { id?: string };
  mode: "create" | "edit";
}

export function BuildingForm({
  open,
  onOpenChange,
  initialData,
  mode,
}: BuildingFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BuildingFormData>({
    resolver: zodResolver(buildingSchema),
    defaultValues: initialData || {
      namaGedung: "",
      alamatLengkap: "",
      kota: "",
      kategoriGedung: "SEDANG",
      contactPerson: "",
      emailGedung: "",
      noTelp: "",
      statusPenawaran: "BELUM_DIKIRIM",
    },
  });

  const onSubmit = async (data: BuildingFormData) => {
    setLoading(true);
    let result: ActionResult;

    if (mode === "edit" && initialData?.id) {
      result = await updateBuilding(initialData.id, data);
    } else {
      result = await createBuilding(data);
    }

    setLoading(false);

    if (result.success) {
      toast.success(result.message);
      reset();
      onOpenChange(false);
    } else {
      toast.error(result.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Tambah Gedung Baru" : "Edit Data Gedung"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          {/* Nama Gedung */}
          <div className="space-y-2">
            <Label htmlFor="namaGedung">Nama Gedung *</Label>
            <Input
              id="namaGedung"
              placeholder="Contoh: Gedung Graha Mandiri"
              {...register("namaGedung")}
            />
            {errors.namaGedung && (
              <p className="text-xs text-destructive">
                {errors.namaGedung.message}
              </p>
            )}
          </div>

          {/* Alamat Lengkap */}
          <div className="space-y-2">
            <Label htmlFor="alamatLengkap">Alamat Lengkap *</Label>
            <Input
              id="alamatLengkap"
              placeholder="Contoh: Jl. Jend. Sudirman No. 59, Jakarta Selatan"
              {...register("alamatLengkap")}
            />
            {errors.alamatLengkap && (
              <p className="text-xs text-destructive">
                {errors.alamatLengkap.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Kota */}
            <div className="space-y-2">
              <Label htmlFor="kota">Kota *</Label>
              <Input
                id="kota"
                placeholder="Contoh: Jakarta"
                {...register("kota")}
              />
              {errors.kota && (
                <p className="text-xs text-destructive">
                  {errors.kota.message}
                </p>
              )}
            </div>

            {/* Kategori */}
            <div className="space-y-2">
              <Label>Kategori Gedung *</Label>
              <Select
                value={watch("kategoriGedung")}
                onValueChange={(val) =>
                  setValue(
                    "kategoriGedung",
                    val as "BESAR" | "SEDANG" | "KECIL",
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BESAR">Besar</SelectItem>
                  <SelectItem value="SEDANG">Sedang</SelectItem>
                  <SelectItem value="KECIL">Kecil</SelectItem>
                </SelectContent>
              </Select>
              {errors.kategoriGedung && (
                <p className="text-xs text-destructive">
                  {errors.kategoriGedung.message}
                </p>
              )}
            </div>
          </div>

          {/* Contact Person */}
          <div className="space-y-2">
            <Label htmlFor="contactPerson">Contact Person</Label>
            <Input
              id="contactPerson"
              placeholder="Contoh: Bpk. Budi"
              {...register("contactPerson")}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="emailGedung">Email Gedung *</Label>
              <Input
                id="emailGedung"
                type="email"
                placeholder="Contoh: info@gedung.co.id"
                {...register("emailGedung")}
              />
              {errors.emailGedung && (
                <p className="text-xs text-destructive">
                  {errors.emailGedung.message}
                </p>
              )}
            </div>

            {/* No Telp */}
            <div className="space-y-2">
              <Label htmlFor="noTelp">No. Telepon</Label>
              <Input
                id="noTelp"
                placeholder="Contoh: 021-12345678"
                {...register("noTelp")}
              />
            </div>
          </div>

          {/* Status Penawaran */}
          <div className="space-y-2">
            <Label>Status Penawaran</Label>
            <Select
              value={watch("statusPenawaran")}
              onValueChange={(val) =>
                setValue(
                  "statusPenawaran",
                  val as "BELUM_DIKIRIM" | "SUDAH_DIKIRIM" | "TERTARIK",
                )
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BELUM_DIKIRIM">Belum Dikirim</SelectItem>
                <SelectItem value="SUDAH_DIKIRIM">Sudah Dikirim</SelectItem>
                <SelectItem value="TERTARIK">Tertarik</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {mode === "create" ? "Tambah Gedung" : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
