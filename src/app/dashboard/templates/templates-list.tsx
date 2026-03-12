"use client";

import { useState } from "react";
import type { EmailTemplate } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, FileText, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TemplateForm } from "./template-form";
import { deleteTemplate } from "./actions";
import { toast } from "sonner";
import type { EmailTemplateFormData } from "@/lib/validations";

interface TemplatesListProps {
  templates: EmailTemplate[];
}

export function TemplatesList({
  templates: initialTemplates,
}: TemplatesListProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState<
    (EmailTemplateFormData & { id: string }) | null
  >(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus template ini?")) return;
    const result = await deleteTemplate(id);
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
  };

  const handleEdit = (template: EmailTemplate) => {
    setEditData({
      id: template.id,
      namaTemplate: template.namaTemplate,
      subjectEmail: template.subjectEmail,
      headerContent: template.headerContent,
      bodyContent: template.bodyContent,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Buat Template
        </Button>
      </div>

      {initialTemplates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="w-16 h-16 text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground text-sm">
              Belum ada template email. Buat template pertama Anda!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {initialTemplates.map((template) => (
            <Card
              key={template.id}
              className="group hover:shadow-lg transition-all duration-200 hover:border-primary/30"
            >
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div className="space-y-1 min-w-0 flex-1">
                  <CardTitle className="text-base truncate">
                    {template.namaTemplate}
                  </CardTitle>
                  <Badge variant="secondary" className="text-xs font-normal">
                    {template.subjectEmail}
                  </Badge>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEdit(template)}>
                      <Pencil className="w-4 h-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => handleDelete(template.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Hapus
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                      Header
                    </p>
                    <p className="text-sm text-foreground/80 line-clamp-2">
                      {template.headerContent}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                      Body
                    </p>
                    <p className="text-sm text-foreground/80 line-clamp-3">
                      {template.bodyContent}
                    </p>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Dibuat:{" "}
                    {new Date(template.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Form */}
      <TemplateForm open={formOpen} onOpenChange={setFormOpen} mode="create" />

      {/* Edit Form */}
      {editData && (
        <TemplateForm
          open={!!editData}
          onOpenChange={(open) => {
            if (!open) setEditData(null);
          }}
          initialData={editData}
          mode="edit"
        />
      )}
    </div>
  );
}
