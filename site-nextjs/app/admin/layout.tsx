import type { Metadata } from "next";
import type { ReactNode } from "react";
import DialogueAdmin from "@/components/admin/DialogueAdmin";
import "./admin.css";

export const metadata: Metadata = {
  title: { absolute: "Administration | PIM Industrie" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="adm">
      {children}
      <DialogueAdmin />
    </div>
  );
}
