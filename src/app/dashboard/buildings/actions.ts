"use server";

import { prisma } from "@/lib/prisma";
import { buildingSchema, type BuildingFormData } from "@/lib/validations";
import { revalidatePath } from "next/cache";

export type ActionResult = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

export async function createBuilding(
  data: BuildingFormData,
): Promise<ActionResult> {
  const parsed = buildingSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validasi gagal",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await prisma.building.create({
      data: {
        namaGedung: parsed.data.namaGedung,
        alamatLengkap: parsed.data.alamatLengkap,
        kota: parsed.data.kota,
        kategoriGedung: parsed.data.kategoriGedung,
        contactPerson: parsed.data.contactPerson || null,
        emailGedung: parsed.data.emailGedung,
        noTelp: parsed.data.noTelp || null,
        statusPenawaran: parsed.data.statusPenawaran,
      },
    });

    revalidatePath("/dashboard/buildings");
    revalidatePath("/dashboard");
    return { success: true, message: "Gedung berhasil ditambahkan!" };
  } catch (error) {
    console.error("Error creating building:", error);
    return { success: false, message: "Gagal menambahkan gedung. Coba lagi." };
  }
}

export async function updateBuilding(
  id: string,
  data: BuildingFormData,
): Promise<ActionResult> {
  const parsed = buildingSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validasi gagal",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await prisma.building.update({
      where: { id },
      data: {
        namaGedung: parsed.data.namaGedung,
        alamatLengkap: parsed.data.alamatLengkap,
        kota: parsed.data.kota,
        kategoriGedung: parsed.data.kategoriGedung,
        contactPerson: parsed.data.contactPerson || null,
        emailGedung: parsed.data.emailGedung,
        noTelp: parsed.data.noTelp || null,
        statusPenawaran: parsed.data.statusPenawaran,
      },
    });

    revalidatePath("/dashboard/buildings");
    revalidatePath("/dashboard");
    return { success: true, message: "Data gedung berhasil diperbarui!" };
  } catch (error) {
    console.error("Error updating building:", error);
    return {
      success: false,
      message: "Gagal memperbarui data gedung. Coba lagi.",
    };
  }
}

export async function deleteBuilding(id: string): Promise<ActionResult> {
  try {
    await prisma.building.delete({ where: { id } });

    revalidatePath("/dashboard/buildings");
    revalidatePath("/dashboard");
    return { success: true, message: "Gedung berhasil dihapus!" };
  } catch (error) {
    console.error("Error deleting building:", error);
    return { success: false, message: "Gagal menghapus gedung. Coba lagi." };
  }
}

export async function getBuildings(params?: {
  kategori?: string;
  kota?: string;
  search?: string;
}) {
  const where: Record<string, unknown> = {};

  if (params?.kategori && params.kategori !== "ALL") {
    where.kategoriGedung = params.kategori;
  }

  if (params?.kota && params.kota !== "ALL") {
    where.kota = params.kota;
  }

  if (params?.search) {
    where.OR = [
      { namaGedung: { contains: params.search, mode: "insensitive" } },
      { alamatLengkap: { contains: params.search, mode: "insensitive" } },
      { emailGedung: { contains: params.search, mode: "insensitive" } },
    ];
  }

  const buildings = await prisma.building.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return buildings;
}

export async function getDistinctCities(): Promise<string[]> {
  const cities = await prisma.building.findMany({
    select: { kota: true },
    distinct: ["kota"],
    orderBy: { kota: "asc" },
  });

  return cities.map((c: { kota: string }) => c.kota);
}
