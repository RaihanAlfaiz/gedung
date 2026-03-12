import { getBuildings, getDistinctCities } from "./actions";
import { BuildingsTable } from "./buildings-table";

export default async function BuildingsPage() {
  const [buildings, cities] = await Promise.all([
    getBuildings(),
    getDistinctCities(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Data Gedung</h1>
        <p className="text-muted-foreground mt-1">
          Kelola data gedung yang akan menerima penawaran Furivikasi Solar.
        </p>
      </div>

      <BuildingsTable initialBuildings={buildings} cities={cities} />
    </div>
  );
}
