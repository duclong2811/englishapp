import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/account/login-form";
import { PageHeading } from "@/components/empty-state";

export const metadata: Metadata = { title: "Đăng nhập", robots: { index: false } };

export default function LoginPage() {
  return (
    <>
      <PageHeading title="Tài khoản" intro="Đăng nhập để dùng các tính năng AI và lưu tiến độ học trên mọi thiết bị." />
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
      <p className="mt-8 max-w-md text-sm text-ink-soft text-pretty">
        Khi tạo tài khoản, bạn đồng ý với{" "}
        <Link href="/terms" className="font-medium text-accent hover:underline">
          Điều khoản sử dụng
        </Link>{" "}
        và{" "}
        <Link href="/privacy" className="font-medium text-accent hover:underline">
          Chính sách quyền riêng tư
        </Link>
        .
      </p>
    </>
  );
}
