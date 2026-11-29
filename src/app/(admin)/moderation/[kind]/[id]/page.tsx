import { notFound } from "next/navigation";
import { Review } from "@/features/moderation/review";
export const dynamic = "force-dynamic";
export default async function ReviewPage({
  params,
}: {
  params: Promise<{ kind: string; id: string }>;
}) {
  const { kind, id } = await params;
  if (
    (kind !== "post" && kind !== "comment") ||
    !Number.isSafeInteger(Number(id)) ||
    Number(id) < 1
  )
    notFound();
  return <Review kind={kind} id={Number(id)} />;
}
