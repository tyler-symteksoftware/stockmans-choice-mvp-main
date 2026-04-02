export interface MediaLink {
  id: number;
  lotId: number;
  url: string;
  type: "photo" | "video" | "document";
  sequenceOrder: number;
  createdAt: string;
}
