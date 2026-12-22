import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line bg-paper text-sm text-muted">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-5">
        <p>
          Zaria Federal Constituency <span aria-hidden>·</span> Unofficial project guide
        </p>
        <Link href="/about#methodology" className="text-link">
          Data methodology
        </Link>
      </div>
    </footer>
  );
}
