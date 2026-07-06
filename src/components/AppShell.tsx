export function AppShell({
  header,
  nav,
  children,
}: {
  header: React.ReactNode;
  nav?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh w-full justify-center bg-[radial-gradient(120%_90%_at_50%_-10%,#101418_0%,#050506_60%)]">
      <div className="flex w-full max-w-[430px] flex-col bg-bg sm:my-8 sm:min-h-0 sm:rounded-frame sm:border sm:border-white/10 sm:shadow-2xl">
        {header}
        <div className="scr flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </div>
        {nav}
      </div>
    </div>
  );
}
