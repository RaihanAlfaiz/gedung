import { prisma } from "@/lib/prisma";
import {
  Building2,
  Mail,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Send,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

async function getDashboardStats() {
  const [
    totalBuildings,
    buildingsByCategory,
    buildingsByStatus,
    totalEmailsSent,
    totalEmailsFailed,
    recentEmails,
  ] = await Promise.all([
    prisma.building.count(),
    prisma.building.groupBy({
      by: ["kategoriGedung"],
      _count: { id: true },
    }),
    prisma.building.groupBy({
      by: ["statusPenawaran"],
      _count: { id: true },
    }),
    prisma.emailLog.count({ where: { status: "SENT" } }),
    prisma.emailLog.count({ where: { status: "FAILED" } }),
    prisma.emailLog.findMany({
      take: 5,
      orderBy: { sentAt: "desc" },
      include: {
        building: { select: { namaGedung: true, emailGedung: true } },
        template: { select: { namaTemplate: true } },
      },
    }),
  ]);

  const categoryMap: Record<string, number> = { BESAR: 0, SEDANG: 0, KECIL: 0 };
  buildingsByCategory.forEach((item) => {
    categoryMap[item.kategoriGedung] = item._count.id;
  });

  const statusMap: Record<string, number> = {
    BELUM_DIKIRIM: 0,
    SUDAH_DIKIRIM: 0,
    TERTARIK: 0,
  };
  buildingsByStatus.forEach((item) => {
    statusMap[item.statusPenawaran] = item._count.id;
  });

  return {
    totalBuildings,
    categoryMap,
    statusMap,
    totalEmailsSent,
    totalEmailsFailed,
    recentEmails,
  };
}

const categoryLabels: Record<string, string> = {
  BESAR: "Besar",
  SEDANG: "Sedang",
  KECIL: "Kecil",
};

const categoryColors: Record<string, string> = {
  BESAR: "from-violet-500 to-purple-600",
  SEDANG: "from-blue-500 to-cyan-500",
  KECIL: "from-emerald-500 to-teal-500",
};

const statusLabels: Record<string, string> = {
  BELUM_DIKIRIM: "Belum Dikirim",
  SUDAH_DIKIRIM: "Sudah Dikirim",
  TERTARIK: "Tertarik",
};

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Ringkasan data gedung dan aktivitas email campaign Furivikasi Solar.
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Gedung
            </CardTitle>
            <Building2 className="w-5 h-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalBuildings}</div>
            <p className="text-xs text-muted-foreground mt-1">
              terdaftar di database
            </p>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-chart-2" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Email Terkirim
            </CardTitle>
            <Send className="w-5 h-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalEmailsSent}</div>
            <p className="text-xs text-muted-foreground mt-1">
              berhasil dikirim
            </p>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-green-400" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Email Gagal
            </CardTitle>
            <AlertCircle className="w-5 h-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalEmailsFailed}</div>
            <p className="text-xs text-muted-foreground mt-1">gagal terkirim</p>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-orange-400" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Gedung Tertarik
            </CardTitle>
            <TrendingUp className="w-5 h-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats.statusMap["TERTARIK"]}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              menunjukkan ketertarikan
            </p>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-yellow-400" />
        </Card>
      </div>

      {/* Category & Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Category */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Gedung per Kategori</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(stats.categoryMap).map(([key, value]) => {
              const percentage =
                stats.totalBuildings > 0
                  ? Math.round((value / stats.totalBuildings) * 100)
                  : 0;
              return (
                <div key={key} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full bg-gradient-to-r ${categoryColors[key]}`}
                      />
                      <span className="text-sm font-medium">
                        {categoryLabels[key]}
                      </span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {value} ({percentage}%)
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${categoryColors[key]} transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* By Status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Status Penawaran</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(stats.statusMap).map(([key, value]) => (
              <div
                key={key}
                className="flex items-center justify-between p-3 rounded-xl bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  {key === "BELUM_DIKIRIM" && (
                    <Mail className="w-5 h-5 text-muted-foreground" />
                  )}
                  {key === "SUDAH_DIKIRIM" && (
                    <CheckCircle2 className="w-5 h-5 text-blue-500" />
                  )}
                  {key === "TERTARIK" && (
                    <TrendingUp className="w-5 h-5 text-amber-500" />
                  )}
                  <span className="text-sm font-medium">
                    {statusLabels[key]}
                  </span>
                </div>
                <Badge variant="secondary" className="text-sm font-bold">
                  {value}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Email Logs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Log Email Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentEmails.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Mail className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Belum ada email yang dikirim.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentEmails.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-muted/50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                        log.status === "SENT"
                          ? "bg-emerald-500"
                          : "bg-destructive"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {log.building.namaGedung}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {log.building.emailGedung} · {log.template.namaTemplate}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <Badge
                      variant={
                        log.status === "SENT" ? "default" : "destructive"
                      }
                      className="text-[10px]"
                    >
                      {log.status === "SENT" ? "Terkirim" : "Gagal"}
                    </Badge>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {new Date(log.sentAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
