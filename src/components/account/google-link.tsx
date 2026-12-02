export function GoogleLink({ next }: { next: string }) {
  return (
    <div className="mt-6 space-y-4">
      <a href={`/api/auth/google?${new URLSearchParams({ next })}`}
        className="flex min-h-11 w-full items-center justify-center gap-2.5 rounded-md border border-line bg-sheet px-3 font-medium text-ink hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.2 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.76 7.18l7.73 6C44.42 38.04 46.98 31.88 46.98 24.55Z" />
          <path fill="#FBBC05" d="M10.53 28.59C10.05 27.14 9.79 25.6 9.79 24s.27-3.14.74-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19Z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.5 42.62 14.62 48 24 48Z" />
        </svg>
        Tiếp tục với Google
      </a>
      <div className="flex items-center gap-3 text-sm text-ink-soft">
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
        hoặc
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
