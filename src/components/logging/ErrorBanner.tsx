/** Shared error banner for both logging screens (template and manual) -
 * renders nothing when there is no message. */
export function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="mx-5 mb-4 rounded-control border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger-soft"
    >
      {message}
    </div>
  );
}
