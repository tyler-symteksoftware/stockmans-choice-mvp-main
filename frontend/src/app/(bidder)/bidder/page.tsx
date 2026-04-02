import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";

export default function BidderIndexPage() {
  redirect(ROUTES.bidderDashboard);
}
