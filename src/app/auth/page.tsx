"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthPanel } from "@/components/AuthPanel";

export default function AuthPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#FAF9F6] px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-md mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#359681] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda Harfia
        </Link>
      </div>

      <AuthPanel
        onSuccess={() => router.push("/")}
        onContinueGuest={() => router.push("/")}
      />
    </div>
  );
}
