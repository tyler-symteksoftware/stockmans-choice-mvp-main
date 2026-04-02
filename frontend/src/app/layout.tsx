import type { Metadata } from "next";
import { Wix_Madefor_Text } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import { RecoveryRedirect } from "@/components/auth/RecoveryRedirect";
import "./globals.css";

const wixMadeforText = Wix_Madefor_Text({
  subsets: ["latin"],
  variable: "--font-madefor-text",
});

export const metadata: Metadata = {
  title: "Stockmans Choice Auction | Premier Livestock Auctions",
  description:
    "Driven by integrity. Built for stockmen. Premier online cattle auction platform for commercial breeding stock.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${wixMadeforText.variable} antialiased`}>
        <RecoveryRedirect />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
