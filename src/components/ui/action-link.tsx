import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function ActionLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="action-link" href={href}>
      {children}
      <ArrowRight size={20} aria-hidden />
    </Link>
  );
}
