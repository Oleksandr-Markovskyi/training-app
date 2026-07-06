import { AppShell } from "@/components/AppShell";
import { AppHeader } from "@/components/AppHeader";
import { ManualLoggingScreen } from "@/components/logging/ManualLoggingScreen";
import { getSessionUserId } from "@/lib/session";
import { getLang } from "@/lib/get-lang";
import { dict } from "@/lib/i18n";
import { getExerciseCatalog } from "@/lib/queries";
import { muscleGroupOptions } from "@/lib/analytics";

export default async function ManualLogPage() {
  const userId = await getSessionUserId();
  const lang = await getLang();
  const t = dict(lang);
  const catalog = await getExerciseCatalog(userId);

  return (
    <AppShell header={<AppHeader title={t.manual_title} showBack />}>
      <ManualLoggingScreen
        catalog={catalog}
        muscleGroups={muscleGroupOptions(lang)}
        t={t}
      />
    </AppShell>
  );
}
