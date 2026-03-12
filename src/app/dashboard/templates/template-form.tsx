"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  emailTemplateSchema,
  type EmailTemplateFormData,
} from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createTemplate, updateTemplate } from "./actions";
import type { ActionResult } from "../buildings/actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useState } from "react";

interface TemplateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: EmailTemplateFormData & { id?: string };
  mode: "create" | "edit";
}

export function TemplateForm({
  open,
  onOpenChange,
  initialData,
  mode,
}: TemplateFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EmailTemplateFormData>({
    resolver: zodResolver(emailTemplateSchema),
    defaultValues: initialData || {
      namaTemplate: "",
      subjectEmail: "",
      headerContent: "",
      bodyContent: "",
    },
  });

  const onSubmit = async (data: EmailTemplateFormData) => {
    setLoading(true);
    let result: ActionResult;

    if (mode === "edit" && initialData?.id) {
      result = await updateTemplate(initialData.id, data);
    } else {
      result = await createTemplate(data);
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
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Buat Template Baru" : "Edit Template"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          {/* Nama Template */}
          <div className="space-y-2">
            <Label htmlFor="namaTemplate">Nama Template *</Label>
            <Input
              id="namaTemplate"
              placeholder="Contoh: Penawaran Q1 2026"
              {...register("namaTemplate")}
            />
            {errors.namaTemplate && (
              <p className="text-xs text-destructive">
                {errors.namaTemplate.message}
              </p>
            )}
          </div>

          {/* Subject Email */}
          <div className="space-y-2">
            <Label htmlFor="subjectEmail">Subject Email *</Label>
            <Input
              id="subjectEmail"
              placeholder="Contoh: Penawaran Spesial Furivikasi Solar untuk Gedung Anda"
              {...register("subjectEmail")}
            />
            {errors.subjectEmail && (
              <p className="text-xs text-destructive">
                {errors.subjectEmail.message}
              </p>
            )}
          </div>

          {/* Header Content */}
          <div className="space-y-2">
            <Label htmlFor="headerContent">Header Email *</Label>
            <Textarea
              id="headerContent"
              placeholder="Tulis header / pembuka email di sini..."
              rows={4}
              {...register("headerContent")}
            />
            {errors.headerContent && (
              <p className="text-xs text-destructive">
                {errors.headerContent.message}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Gunakan {`{{nama_gedung}}`} untuk personalisasi nama gedung,{" "}
              {`{{contact_person}}`} untuk nama kontak.
            </p>
          </div>

          {/* Body Content */}
          <div className="space-y-2">
            <Label htmlFor="bodyContent">Body Email *</Label>
            <Textarea
              id="bodyContent"
              placeholder="Tulis isi email penawaran di sini. Anda bisa menggunakan placeholder {{nama_gedung}} untuk personalisasi..."
              rows={8}
              {...register("bodyContent")}
            />
            {errors.bodyContent && (
              <p className="text-xs text-destructive">
                {errors.bodyContent.message}
              </p>
            )}
          </div>

          {/* Preview Info */}
          <div className="rounded-xl bg-muted/50 border p-4">
            <p className="text-xs font-semibold text-muted-foreground mb-1">
              💡 Placeholder yang tersedia:
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              <code className="text-[11px] bg-primary/10 text-primary px-2 py-1 rounded">
                {`{{nama_gedung}}`}
              </code>
              <code className="text-[11px] bg-primary/10 text-primary px-2 py-1 rounded">
                {`{{contact_person}}`}
              </code>
              <code className="text-[11px] bg-primary/10 text-primary px-2 py-1 rounded">
                {`{{alamat}}`}
              </code>
              <code className="text-[11px] bg-primary/10 text-primary px-2 py-1 rounded">
                {`{{kota}}`}
              </code>
            </div>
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
              {mode === "create" ? "Buat Template" : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
