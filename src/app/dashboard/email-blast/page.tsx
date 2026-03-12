import { getBuildings, getDistinctCities } from "../buildings/actions";
import { getTemplates } from "../templates/actions";
import { EmailBlastClient } from "./email-blast-client";

export default async function EmailBlastPage() {
  const [buildings, cities, templates] = await Promise.all([
    getBuildings(),
    getDistinctCities(),
    getTemplates(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Email Campaign</h1>
        <p className="text-muted-foreground mt-1">
          Pilih gedung dan template, lalu kirim penawaran Furivikasi Solar
          secara massal.
        </p>
      </div>

      <EmailBlastClient
        buildings={buildings}
        cities={cities}
        templates={templates}
      />
    </div>
  );
}
