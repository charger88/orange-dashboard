export function LoaderSpinner({ message }: { message?: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-comment">
      <div className="h-4 w-4 animate-spin rounded-full border-2 border-t-comment" />
      {message && <span>{message}…</span>}
    </div>
  );
}
