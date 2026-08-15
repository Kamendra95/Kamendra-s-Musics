export default function Loading({ label = 'Loading...', full = false }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${full ? 'min-h-[50vh]' : 'py-12'}`}>
      <div className="admin-spinner" />
      <p className="text-sm text-admin-muted">{label}</p>
    </div>
  );
}