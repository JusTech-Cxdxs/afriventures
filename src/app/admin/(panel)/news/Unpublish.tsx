"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { unpublishArticle } from "./actions";

export function Unpublish({ id }: { id: number }) {
  const [busy, start] = useTransition();
  const router = useRouter();
  return (
    <button type="button" disabled={busy} onClick={() => confirm("Take this article off the website?") && start(async () => { await unpublishArticle(id); router.refresh(); })}>
      Unpublish
    </button>
  );
}
