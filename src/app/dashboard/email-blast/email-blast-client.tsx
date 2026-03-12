"use client";

import { useState, useCallback } from "react";
import type { EmailTemplate } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Mail,
  Send,
  CheckCircle2,
  XCircle,
  Loader2,
  Rocket,
  Zap,
} from "lucide-react";
import { BuildingsTable } from "../buildings/buildings-table";
import { toast } from "sonner";
import type { Building } from "@/generated/prisma/client";

interface EmailBlastClientProps {
  buildings: Building[];
  cities: string[];
  templates: EmailTemplate[];
}

type BatchResult = {
  buildingId?: string;
  namaGedung?: string;
  email?: string;
  status: string;
  error?: string;
};

export function EmailBlastClient({
  buildings,
  cities,
  templates,
}: EmailBlastClientProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [templateId, setTemplateId] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState<{
    current: number;
    total: number;
    sent: number;
    failed: number;
    results: BatchResult[];
  } | null>(null);

  const handleSelectionChange = useCallback((ids: string[]) => {
    setSelectedIds(ids);
  }, []);

  const startBlast = () => {
    if (selectedIds.length === 0) {
      toast.error("Pilih minimal 1 gedung untuk mengirim email");
      return;
    }
    setConfirmOpen(true);
  };

  const executeBlast = async () => {
    if (!templateId) {
      toast.error("Pilih template email terlebih dahulu");
      return;
    }

    setConfirmOpen(false);
    setSending(true);
    setProgress({
      current: 0,
      total: selectedIds.length,
      sent: 0,
      failed: 0,
      results: [],
    });

    let batchIndex = 0;
    let totalSent = 0;
    let totalFailed = 0;
    const allResults: BatchResult[] = [];

    try {
      // Sequential batch processing
      while (true) {
        const response = await fetch("/api/email-blast", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            buildingIds: selectedIds,
            templateId,
            batchIndex,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          toast.error(data.error || "Terjadi kesalahan");
          break;
        }

        totalSent += data.batchSent || 0;
        totalFailed += data.batchFailed || 0;

        if (data.batchResults) {
          allResults.push(...data.batchResults);
        }

        setProgress({
          current: data.processedSoFar || 0,
          total: selectedIds.length,
          sent: totalSent,
          failed: totalFailed,
          results: allResults,
        });

        if (data.completed) {
          break;
        }

        batchIndex = data.nextBatchIndex;
      }

      toast.success(
        `Email blast selesai! ${totalSent} terkirim, ${totalFailed} gagal.`,
      );
    } catch (error) {
      console.error("Blast error:", error);
      toast.error("Terjadi kesalahan saat mengirim email.");
    } finally {
      setSending(false);
    }
  };

  const selectedTemplate = templates.find((t) => t.id === templateId);
  const progressPercentage = progress
    ? Math.round((progress.current / progress.total) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-chart-2/5">
        <CardContent className="flex flex-col sm:flex-row items-start sm:items-center gap-4 py-5">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center shadow-lg shadow-primary/25">
              <Rocket className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold">Kirim Email Penawaran</p>
              <p className="text-sm text-muted-foreground">
                Pilih gedung dari tabel di bawah, lalu klik tombol kirim.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-sm">
              <Zap className="w-3 h-3 mr-1" />
              {selectedIds.length} dipilih
            </Badge>
            <Button
              onClick={startBlast}
              disabled={selectedIds.length === 0 || sending}
              className="bg-gradient-to-r from-primary to-chart-2 hover:opacity-90 shadow-lg shadow-primary/25"
            >
              {sending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}
              Kirim Penawaran
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Progress Card */}
      {progress && (
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              {sending ? (
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              )}
              {sending ? "Mengirim Email..." : "Pengiriman Selesai"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {progress.current} dari {progress.total} email
                </span>
                <span className="font-medium">{progressPercentage}%</span>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-chart-2 transition-all duration-500 ease-out"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="text-muted-foreground">Terkirim:</span>
                <span className="font-bold text-emerald-500">
                  {progress.sent}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <XCircle className="w-4 h-4 text-destructive" />
                <span className="text-muted-foreground">Gagal:</span>
                <span className="font-bold text-destructive">
                  {progress.failed}
                </span>
              </div>
            </div>

            {/* Results List */}
            {progress.results.length > 0 && (
              <div className="max-h-48 overflow-y-auto space-y-1.5 mt-3">
                {progress.results.map((r, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-muted/50 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          r.status === "SENT"
                            ? "bg-emerald-500"
                            : "bg-destructive"
                        }`}
                      />
                      <span className="truncate">
                        {r.namaGedung || "Unknown"}{" "}
                        <span className="text-muted-foreground">
                          ({r.email || ""})
                        </span>
                      </span>
                    </div>
                    <Badge
                      variant={r.status === "SENT" ? "default" : "destructive"}
                      className="text-[10px] flex-shrink-0 ml-2"
                    >
                      {r.status === "SENT" ? "✓" : "✗"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Buildings Table with Selection */}
      <BuildingsTable
        initialBuildings={buildings}
        cities={cities}
        selectionMode={true}
        onSelectionChange={handleSelectionChange}
      />

      {/* Template Selection Modal */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary" />
              Kirim Email Penawaran
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 my-4">
            <div className="rounded-xl bg-muted/50 border p-4">
              <p className="text-sm font-medium">
                Anda akan mengirim email ke{" "}
                <span className="text-primary font-bold">
                  {selectedIds.length}
                </span>{" "}
                gedung.
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Email akan dikirim dalam batch 5 per request untuk menghindari
                timeout.
              </p>
            </div>

            {/* Template Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Pilih Template Email
              </label>
              <Select value={templateId} onValueChange={setTemplateId}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih template..." />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.namaTemplate}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Template Preview */}
            {selectedTemplate && (
              <div className="rounded-xl border p-4 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Preview
                </p>
                <p className="text-sm font-medium">
                  Subject: {selectedTemplate.subjectEmail}
                </p>
                <p className="text-xs text-muted-foreground line-clamp-3">
                  {selectedTemplate.headerContent}
                </p>
                <p className="text-xs text-muted-foreground line-clamp-3">
                  {selectedTemplate.bodyContent}
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={executeBlast}
              disabled={!templateId}
              className="bg-gradient-to-r from-primary to-chart-2"
            >
              <Send className="w-4 h-4 mr-2" />
              Kirim Sekarang
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
