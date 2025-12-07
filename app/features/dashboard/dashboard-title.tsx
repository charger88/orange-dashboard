export function DashboardTitle({ id, name, children }: { id: string, name?: string, children?: React.ReactNode }) {
  return (
    <h2 className="text-xl font-semibold text-center mb-4">{ name ?? `Dashboard #${id}` } {children}</h2>
  );
}
