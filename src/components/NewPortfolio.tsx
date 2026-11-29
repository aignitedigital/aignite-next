"use client";

import { useSearchParams } from "next/navigation";
import BuilderWizard from "@/components/BuilderWizard";

export default function NewPortfolio() {
  const editId = useSearchParams().get("edit");
  return <BuilderWizard key={editId ?? "new"} editId={editId} />;
}
