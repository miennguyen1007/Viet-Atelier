import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { isAdmin, isAdminConfigured } from "@/lib/admin";
import "./admin.css";

export const metadata: Metadata = { title: "Quản trị tin tức — VIET ATELIER", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="admin">{(await isAdmin()) ? children : <AdminLogin configured={isAdminConfigured()} />}</div>;
}
