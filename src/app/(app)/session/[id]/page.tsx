import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { AppHeader } from "@/components/AppHeader";
import { SessionDetail } from "@/components/journal/SessionDetail";
import { getSessionUserId } from "@/lib/session";
import { getLang } from "@/lib/get-lang";
import { dict } from "@/lib/i18n";
import { getSession } from "@/lib/queries";

export default async function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await getSessionUserId();
  const session = await getSession(userId, id);
  if (!session) notFound();

  const lang = await getLang();
  const t = dict(lang);

  return (
    <AppShell header={<AppHeader title={`${t.workout} ${session.letter}`} showBack />}>
      <SessionDetail session={session} lang={lang} t={t} />
    </AppShell>
  );
}
