import { notFound } from "next/navigation";
import { ModerationQueue } from "@/features/moderation/queue";
import { Reports } from "@/features/moderation/reports";
import { Catalog } from "@/features/catalog/catalog";
import { HistoryView } from "@/features/history/history";
import { Models } from "@/features/models/models";
import { Users } from "@/features/users/users";
export const dynamic = "force-dynamic";
export default async function SectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { section } = await params;
  switch (section) {
    case "moderation":
      return <ModerationQueue key={JSON.stringify(await searchParams)} />;
    case "reports":
      return <Reports />;
    case "catalog":
      return <Catalog />;
    case "sources":
      return <Catalog sources />;
    case "models":
      return <Models />;
    case "history":
      return <HistoryView />;
    case "users":
      return <Users />;
    default:
      notFound();
  }
}
