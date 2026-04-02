import apiClient from "./client";
import type { Seller } from "@/lib/types/seller";

export async function getSellers(): Promise<Seller[]> {
  const response = await apiClient.get<Seller[]>(
    "/rest/v1/sellers?order=name.asc&select=*"
  );
  return response.data;
}

export async function getSellerById(id: number): Promise<Seller | null> {
  const response = await apiClient.get<Seller[]>(
    `/rest/v1/sellers?id=eq.${encodeURIComponent(id)}&select=*`
  );
  return response.data[0] ?? null;
}

export async function createSeller(data: {
  name: string;
  address: string;
  phone: string;
}): Promise<Seller> {
  const response = await apiClient.post<Seller[]>("/rest/v1/sellers", data, {
    headers: { Prefer: "return=representation" },
  });
  return response.data[0];
}

export async function updateSeller(
  id: number,
  data: Partial<{ name: string; address: string; phone: string }>
): Promise<Seller> {
  const response = await apiClient.patch<Seller[]>(
    `/rest/v1/sellers?id=eq.${encodeURIComponent(id)}`,
    data,
    { headers: { Prefer: "return=representation" } }
  );
  return response.data[0];
}

export async function deleteSeller(id: number): Promise<void> {
  await apiClient.delete(
    `/rest/v1/sellers?id=eq.${encodeURIComponent(id)}`
  );
}
