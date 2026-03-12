import { getTemplates } from "./actions";
import { TemplatesList } from "./templates-list";

export default async function TemplatesPage() {
  const templates = await getTemplates();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Template Email</h1>
        <p className="text-muted-foreground mt-1">
          Kelola template email untuk campaign penawaran Furivikasi Solar.
        </p>
      </div>

      <TemplatesList templates={templates} />
    </div>
  );
}
