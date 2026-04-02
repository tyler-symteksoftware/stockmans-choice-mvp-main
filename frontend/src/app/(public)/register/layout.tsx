import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register | Stockmans Choice Auction",
  description:
    "Apply to buy at auction or register to sell livestock with Stockmans Choice Auction.",
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
