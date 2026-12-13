// Status is never colour alone: always a dot and a word (specification 10).
export function Status({ kind, label }: { kind: "idle" | "live"; label: string }) {
  return (
    <span className={`status status-${kind}`}>
      <span className="status-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
