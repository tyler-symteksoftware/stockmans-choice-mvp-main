/**
 * Bidder/Profile aligned with profiles DB table.
 */
// export interface Bidder {
//   id: string;
//   bidderNumber: number;
//   displayName: string;
//   role: "admin" | "bidder";
//   email: string;
//   createdAt: string;
//   updatedAt: string;
// }

/**
 * Input for creating a new bidder (admin-managed).
 */
export interface BidderCreateInput {
  email: string;
  phone: string;
  displayName: string;
  bidderNumber: string;
}
