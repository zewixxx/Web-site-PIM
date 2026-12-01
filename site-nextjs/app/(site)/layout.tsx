import type { ReactNode } from "react";
import FinDeSite from "@/components/FinDeSite";

export default function SiteLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <>
      {children}
      <FinDeSite />
    </>
  );
}
