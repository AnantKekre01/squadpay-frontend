const STYLES = {
  ACCEPTED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  REJECTED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

const LABELS = {
  ACCEPTED: "Settled",
  PENDING: "Pending",
  REJECTED: "Rejected",
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || STYLES.PENDING;
  const label = LABELS[status] || status;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
