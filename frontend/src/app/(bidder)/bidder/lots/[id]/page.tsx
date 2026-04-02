import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";

/** Lot detail is shown on the landing page; redirect to expanded view. */
interface BidderLotRedirectProps {
  params: Promise<{ id: string }>;
}

export default async function BidderLotRedirectPage({
  params,
}: BidderLotRedirectProps) {
  const { id } = await params;
  redirect(ROUTES.lotExpand(id));
}
