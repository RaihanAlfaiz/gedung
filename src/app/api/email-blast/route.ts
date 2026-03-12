/**
 * Email Blast API Route - Batch Processing
 *
 * ARSITEKTUR: Client-Side Batching
 * ================================
 * Untuk menghindari Vercel Serverless timeout (10-15 detik),
 * kita TIDAK mengirim semua email dalam satu request.
 *
 * Strategi:
 * 1. Client mengirim request per-batch (5 email per batch)
 * 2. Setiap batch diproses dalam satu API call (<10 detik)
 * 3. Client menunggu batch selesai sebelum mengirim batch berikutnya
 * 4. Progress ditampilkan secara real-time di UI
 *
 * Alternatif untuk skala lebih besar:
 * - Upstash QStash untuk background job queue
 * - Inngest untuk event-driven background functions
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const BATCH_SIZE = 5;

// Simulate email sending (replace with Resend/Nodemailer in production)
async function sendEmail(
  to: string,
  subject: string,
  headerContent: string,
  bodyContent: string,
  buildingData: {
    namaGedung: string;
    contactPerson: string | null;
    alamatLengkap: string;
    kota: string;
  },
): Promise<{ success: boolean; error?: string }> {
  try {
    // Replace placeholders with actual data
    const personalizedHeader = headerContent
      .replace(/\{\{nama_gedung\}\}/g, buildingData.namaGedung)
      .replace(
        /\{\{contact_person\}\}/g,
        buildingData.contactPerson || "Bapak/Ibu",
      )
      .replace(/\{\{alamat\}\}/g, buildingData.alamatLengkap)
      .replace(/\{\{kota\}\}/g, buildingData.kota);

    const personalizedBody = bodyContent
      .replace(/\{\{nama_gedung\}\}/g, buildingData.namaGedung)
      .replace(
        /\{\{contact_person\}\}/g,
        buildingData.contactPerson || "Bapak/Ibu",
      )
      .replace(/\{\{alamat\}\}/g, buildingData.alamatLengkap)
      .replace(/\{\{kota\}\}/g, buildingData.kota);

    // ============================================================
    // PRODUCTION: Uncomment one of the options below
    // ============================================================

    // Option 1: Resend
    // const { Resend } = require('resend');
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // await resend.emails.send({
    //   from: process.env.EMAIL_FROM!,
    //   to,
    //   subject,
    //   html: `<div>${personalizedHeader}</div><div>${personalizedBody}</div>`,
    // });

    // Option 2: Nodemailer
    // const transporter = nodemailer.createTransport({...});
    // await transporter.sendMail({
    //   from: process.env.EMAIL_FROM,
    //   to,
    //   subject,
    //   html: `<div>${personalizedHeader}</div><div>${personalizedBody}</div>`,
    // });

    // SIMULATION: Simulate network delay (remove in production)
    await new Promise((resolve) =>
      setTimeout(resolve, 200 + Math.random() * 300),
    );

    // Simulate random failure (5% chance) for demo
    if (Math.random() < 0.05) {
      throw new Error("Simulated email delivery failure");
    }

    console.log(`📧 Email sent to: ${to} | Subject: ${subject}`);
    console.log(`   Header: ${personalizedHeader.substring(0, 80)}...`);

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { buildingIds, templateId, batchIndex = 0 } = body;

    if (
      !buildingIds ||
      !Array.isArray(buildingIds) ||
      buildingIds.length === 0
    ) {
      return NextResponse.json(
        { error: "buildingIds wajib diisi dan tidak boleh kosong" },
        { status: 400 },
      );
    }

    if (!templateId) {
      return NextResponse.json(
        { error: "templateId wajib diisi" },
        { status: 400 },
      );
    }

    // Get template
    const template = await prisma.emailTemplate.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      return NextResponse.json(
        { error: "Template tidak ditemukan" },
        { status: 404 },
      );
    }

    // Calculate batch slice
    const startIdx = batchIndex * BATCH_SIZE;
    const batchIds = buildingIds.slice(startIdx, startIdx + BATCH_SIZE);
    const totalBatches = Math.ceil(buildingIds.length / BATCH_SIZE);

    if (batchIds.length === 0) {
      return NextResponse.json({
        completed: true,
        message: "Semua batch sudah diproses",
        totalProcessed: buildingIds.length,
      });
    }

    // Get buildings for this batch
    const buildings = await prisma.building.findMany({
      where: { id: { in: batchIds } },
    });

    // Process each email in the batch
    const results = await Promise.allSettled(
      buildings.map(async (building) => {
        const emailResult = await sendEmail(
          building.emailGedung,
          template.subjectEmail,
          template.headerContent,
          template.bodyContent,
          {
            namaGedung: building.namaGedung,
            contactPerson: building.contactPerson,
            alamatLengkap: building.alamatLengkap,
            kota: building.kota,
          },
        );

        // Log the email
        await prisma.emailLog.create({
          data: {
            buildingId: building.id,
            templateId: template.id,
            status: emailResult.success ? "SENT" : "FAILED",
            errorMessage: emailResult.error || null,
          },
        });

        // Update building status
        if (emailResult.success) {
          await prisma.building.update({
            where: { id: building.id },
            data: { statusPenawaran: "SUDAH_DIKIRIM" },
          });
        }

        return {
          buildingId: building.id,
          namaGedung: building.namaGedung,
          email: building.emailGedung,
          status: emailResult.success ? "SENT" : "FAILED",
          error: emailResult.error,
        };
      }),
    );

    const batchResults = results.map((r) =>
      r.status === "fulfilled"
        ? r.value
        : { status: "FAILED", error: "Unexpected error" },
    );

    const sent = batchResults.filter((r) => r.status === "SENT").length;
    const failed = batchResults.filter((r) => r.status === "FAILED").length;

    const hasNextBatch = batchIndex + 1 < totalBatches;

    return NextResponse.json({
      completed: !hasNextBatch,
      batchIndex,
      totalBatches,
      nextBatchIndex: hasNextBatch ? batchIndex + 1 : null,
      batchResults,
      batchSent: sent,
      batchFailed: failed,
      processedSoFar: startIdx + batchIds.length,
      totalItems: buildingIds.length,
    });
  } catch (error) {
    console.error("Email blast error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengirim email" },
      { status: 500 },
    );
  }
}
