export default function InstallerLoading({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex min-h-60 flex-col items-center justify-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-gray-800" />
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  );
}