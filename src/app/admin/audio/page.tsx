import type { Metadata } from "next";
import Link from "next/link";
import { AudioAudit } from "@/components/account/audio-audit";

export const metadata: Metadata = { title: "Kiểm tra âm thanh", robots: { index: false } };

export default function AudioAuditPage() {
  return (
    <>
      <Link href="/admin" className="back-link">
        Quản trị
      </Link>
      <h1 className="mb-6 mt-3 text-3xl font-semibold tracking-tight">Kiểm tra âm thanh</h1>
      <AudioAudit />
    </>
  );
}
