export function StatusBadge({ active, label }: { active: boolean; label: string }) {
  return <span className={`status-badge ${active ? 'active' : 'inactive'}`}>{label}</span>
}
