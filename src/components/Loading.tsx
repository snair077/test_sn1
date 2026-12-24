/** A placeholder the size of the content that will replace it. */
export function Loading({ label, className }: { label: string; className: string }) {
  return (
    <div
      role="status"
      className={`grid place-items-center rounded-xl bg-raised text-muted motion-safe:animate-pulse ${className}`}
    >
      {label}
    </div>
  )
}
