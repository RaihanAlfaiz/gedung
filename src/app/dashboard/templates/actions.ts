"use server";

import { prisma } from "@/lib/prisma";
import {
  emailTemplateSchema,
  type EmailTemplateFormData,
} from "@/lib/validations";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "../buildings/actions";

export async function getTemplates() {
  return prisma.emailTemplate.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getTemplateById(id: string) {
  return prisma.emailTemplate.findUnique({ where: { id } });
}

export async function createTemplate(
  data: EmailTemplateFormData,
): Promise<ActionResult> {
  const parsed = emailTemplateSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validasi gagal",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await prisma.emailTemplate.create({ data: parsed.data });
    revalidatePath("/dashboard/templates");
    return { success: true, message: "Template berhasil dibuat!" };
  } catch (error) {
    console.error("Error creating template:", error);
    return { success: false, message: "Gagal membuat template. Coba lagi." };
  }
}

export async function updateTemplate(
  id: string,
  data: EmailTemplateFormData,
): Promise<ActionResult> {
  const parsed = emailTemplateSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validasi gagal",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await prisma.emailTemplate.update({
      where: { id },
      data: parsed.data,
    });
    revalidatePath("/dashboard/templates");
    return { success: true, message: "Template berhasil diperbarui!" };
  } catch (error) {
    console.error("Error updating template:", error);
    return {
      success: false,
      message: "Gagal memperbarui template. Coba lagi.",
    };
  }
}

export async function deleteTemplate(id: string): Promise<ActionResult> {
  try {
    await prisma.emailTemplate.delete({ where: { id } });
    revalidatePath("/dashboard/templates");
    return { success: true, message: "Template berhasil dihapus!" };
  } catch (error) {
    console.error("Error deleting template:", error);
    return { success: false, message: "Gagal menghapus template. Coba lagi." };
  }
}
