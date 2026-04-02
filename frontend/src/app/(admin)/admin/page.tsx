"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";

export default function AdminIndexPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(ROUTES.adminLots);
  }, [router]);

  return null;
}
