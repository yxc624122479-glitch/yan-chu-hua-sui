export function AppHeader() {
  return (
    <header className="flex items-center justify-between px-8 py-4">
      <div className="flex items-center gap-2">
        <img src="/logo.png" alt="言出画随" className="h-8 w-8 rounded-lg" />
        <span className="text-lg font-semibold text-primary">言出画随</span>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-sm text-muted">简体中文</span>
        {/* <button className="flex h-8 w-8 items-center justify-center rounded-full border border-border">
          <span className="text-xs">🔔</span>
        </button> */}
        {/* <button className="flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-surface">
          升级
          <span className="flex items-center gap-1 rounded-full bg-surface/20 px-2 py-0.5 text-xs">
            ⚡ 100
          </span>
        </button>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-medium text-surface">
          U
        </div> */}
      </div>
    </header>
  )
}
