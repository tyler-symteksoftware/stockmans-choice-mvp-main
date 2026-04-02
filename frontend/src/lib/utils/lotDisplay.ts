/** Display label for a lot: uses DB id (e.g. Lot SC-1001). */
export function formatLotDisplayTitle(id: number): string {
  return `LOT SC${id}`;
}

/** City, State — same as public lot cards (LotDetailsFields). */
export function formatLotLocationCityState(lot: {
  addressCity?: string | null;
  addressState?: string | null;
}): string {
  return [lot.addressCity, lot.addressState].filter(Boolean).join(", ");
}
