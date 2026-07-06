export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="absolute bottom-[100px] left-1/2 z-20 -translate-x-1/2 rounded-card bg-accent px-6 py-3 font-extrabold text-bg shadow-lg motion-safe:animate-[toastIn_0.3s_ease_both]"
    >
      {message}
    </div>
  );
}
