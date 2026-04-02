import apiClient from "./client";
import type { LotNote } from "@/lib/types/lot-note";

export async function createLotNote(
  lotId: number,
  authorId: string,
  content: string
): Promise<LotNote> {
  const response = await apiClient.post<LotNote[]>(
    "/rest/v1/lot_notes",
    { lotId, authorId, content },
    { headers: { Prefer: "return=representation" } }
  );
  return response.data[0];
}

export async function getNotesForLot(lotId: number): Promise<LotNote[]> {
  const response = await apiClient.get<LotNote[]>(
    `/rest/v1/lot_notes?lot_id=eq.${lotId}&order=created_at.desc`
  );
  return response.data;
}

export async function updateLotNote(
  noteId: string,
  content: string
): Promise<LotNote> {
  const response = await apiClient.patch<LotNote[]>(
    `/rest/v1/lot_notes?id=eq.${noteId}`,
    { content },
    { headers: { Prefer: "return=representation" } }
  );
  return response.data[0];
}

export async function deleteLotNote(noteId: string): Promise<void> {
  await apiClient.delete(`/rest/v1/lot_notes?id=eq.${noteId}`);
}
