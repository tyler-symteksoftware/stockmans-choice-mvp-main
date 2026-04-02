import apiClient from "./client";
import type { Territory } from "@/lib/types/territory";

export async function getTerritories(): Promise<Territory[]> {
  const response = await apiClient.get<Territory[]>(
    "/rest/v1/territories?order=name.asc&select=*"
  );
  return response.data;
}

export async function getTerritoryById(id: number): Promise<Territory | null> {
  const response = await apiClient.get<Territory[]>(
    `/rest/v1/territories?id=eq.${id}&select=*`
  );
  return response.data[0] ?? null;
}

export async function deleteTerritory(id: number): Promise<void> {
  await apiClient.delete(
    `/rest/v1/territories?id=eq.${id}`
  );
}

export async function upsertTerritories(
  territories: Omit<Territory, "id" | "createdAt" | "updatedAt">[]
): Promise<Territory[]> {
  const response = await apiClient.post<Territory[]>(
    "/rest/v1/territories?on_conflict=name",
    territories,
    {
      headers: {
        Prefer: "resolution=merge-duplicates,return=representation",
      },
    }
  );
  return response.data;
}
