import { getSessionUserId } from "@/lib/session";
import { LangProvider } from "@/components/LangProvider";
import { getLang } from "@/lib/get-lang";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await getSessionUserId(); // redirects to /login if unauthenticated
  const initialLang = await getLang();

  return <LangProvider initialLang={initialLang}>{children}</LangProvider>;
}
