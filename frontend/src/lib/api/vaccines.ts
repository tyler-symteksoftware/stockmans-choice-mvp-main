import apiClient from "./client";
import type { Vaccine } from "@/lib/types";

export async function getAllVaccines(): Promise<Vaccine[]> {
  const response = await apiClient.get<Vaccine[]>(
    "/rest/v1/vaccines?select=*&order=name.asc"
  );
  return response.data;
}

interface LotVaccineJoinRow {
  vaccineId: string;
  vaccines: Vaccine;
}

export async function getVaccinesForLot(lotId: number): Promise<Vaccine[]> {
  const response = await apiClient.get<LotVaccineJoinRow[]>(
    `/rest/v1/lot_vaccines?lot_id=eq.${lotId}&select=vaccine_id,vaccines(*)`
  );
  return response.data.map((row) => row.vaccines);
}

export async function assignVaccineToLot(
  lotId: number,
  vaccineId: string
): Promise<void> {
  await apiClient.post(
    "/rest/v1/lot_vaccines",
    { lotId, vaccineId },
    { headers: { Prefer: "return=representation" } }
  );
}

export async function removeVaccineFromLot(
  lotId: number,
  vaccineId: string
): Promise<void> {
  await apiClient.delete(
    `/rest/v1/lot_vaccines?lot_id=eq.${lotId}&vaccine_id=eq.${vaccineId}`
  );
}

export async function createVaccine(name: string): Promise<Vaccine> {
  const response = await apiClient.post<Vaccine[]>(
    "/rest/v1/vaccines",
    { name },
    { headers: { Prefer: "return=representation" } }
  );
  return response.data[0];
}

export async function updateVaccine(id: string, name: string): Promise<Vaccine> {
  const response = await apiClient.patch<Vaccine[]>(
    `/rest/v1/vaccines?id=eq.${id}`,
    { name },
    { headers: { Prefer: "return=representation" } }
  );
  return response.data[0];
}

export async function deleteVaccine(id: string): Promise<void> {
  await apiClient.delete(`/rest/v1/vaccines?id=eq.${id}`);
}
