interface ErrorNoticeProps {
  message: string
  onRetry: () => void
  retrying?: boolean
}

export function ErrorNotice({ message, onRetry, retrying = false }: ErrorNoticeProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger bg-surface p-4"
    >
      <p>{message}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="min-h-11 rounded-md border border-line px-4 font-medium disabled:opacity-60"
      >
        {retrying ? 'Trying again…' : 'Try again'}
      </button>
    </div>
  )
}
