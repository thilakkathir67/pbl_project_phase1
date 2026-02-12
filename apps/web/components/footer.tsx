import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy-950/40 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-white/60">© {new Date().getFullYear()} TestPortal</div>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link className="text-white/60 hover:text-white" href="/">Product</Link>
          <Link className="text-white/60 hover:text-white" href="/create">Create</Link>
          <Link className="text-white/60 hover:text-white" href="/join">Join</Link>
          <Link className="text-white/60 hover:text-white" href="/dashboard">Dashboard</Link>
        </div>
      </div>
    </footer>
  );
}
