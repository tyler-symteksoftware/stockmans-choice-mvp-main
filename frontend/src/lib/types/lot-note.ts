export interface LotNote {
  id: string;
  lotId: number;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
  updatedAt: string | null;
}
