import { z } from "zod";

// ==========================================
// ZOD VALIDATION SCHEMAS
// ==========================================

export const buildingSchema = z.object({
  namaGedung: z
    .string()
    .min(2, "Nama gedung minimal 2 karakter")
    .max(200, "Nama gedung maksimal 200 karakter"),
  alamatLengkap: z
    .string()
    .min(10, "Alamat lengkap minimal 10 karakter")
    .max(500, "Alamat lengkap maksimal 500 karakter"),
  kota: z
    .string()
    .min(2, "Kota minimal 2 karakter")
    .max(100, "Kota maksimal 100 karakter"),
  kategoriGedung: z.enum(["BESAR", "SEDANG", "KECIL"], {
    message: "Pilih kategori gedung yang valid",
  }),
  contactPerson: z
    .string()
    .max(200, "Contact person maksimal 200 karakter")
    .optional(),
  emailGedung: z
    .string()
    .email("Format email tidak valid")
    .max(255, "Email maksimal 255 karakter"),
  noTelp: z.string().max(20, "Nomor telepon maksimal 20 karakter").optional(),
  statusPenawaran: z.enum(["BELUM_DIKIRIM", "SUDAH_DIKIRIM", "TERTARIK"]),
});

export const emailTemplateSchema = z.object({
  namaTemplate: z
    .string()
    .min(2, "Nama template minimal 2 karakter")
    .max(200, "Nama template maksimal 200 karakter"),
  subjectEmail: z
    .string()
    .min(5, "Subject email minimal 5 karakter")
    .max(255, "Subject email maksimal 255 karakter"),
  headerContent: z.string().min(1, "Header content wajib diisi"),
  bodyContent: z.string().min(1, "Body content wajib diisi"),
});

export const emailBlastSchema = z.object({
  buildingIds: z
    .array(z.string())
    .min(1, "Pilih minimal 1 gedung untuk mengirim email"),
  templateId: z.string().min(1, "Pilih template email"),
});

// ==========================================
// INFERRED TYPES
// ==========================================

export type BuildingFormData = z.infer<typeof buildingSchema>;
export type EmailTemplateFormData = z.infer<typeof emailTemplateSchema>;
export type EmailBlastFormData = z.infer<typeof emailBlastSchema>;
