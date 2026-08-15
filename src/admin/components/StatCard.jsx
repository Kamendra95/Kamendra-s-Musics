export default function StatCard({ icon: Icon, label, value, sub, color = 'from-admin-accent to-admin-accent2' }) {
  return (
    <div className="admin-card flex items-center gap-4">
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-white`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-admin-muted">{label}</p>
        <p className="truncate text-2xl font-bold text-admin-text">{value}</p>
        {sub && <p className="truncate text-xs text-admin-muted">{sub}</p>}
      </div>
    </div>
  );
}