export function ErrorMessage({ title, message, children }: { title: string, message: string, children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center w-full p-6">
      <div className="max-w-xl">
        <div className="rounded-lg px-8 py-6 bg-red-100 shadow text-red-900 mb-6">
          <h1 className="text-lg font-semibold">{title}</h1>
          <p className="mt-2 text-sm">{message}</p>
        </div>
        { children }
      </div>
    </div>
  );
}
