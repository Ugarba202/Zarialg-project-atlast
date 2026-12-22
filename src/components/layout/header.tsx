"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crest } from "@/components/ui/crest";
import { Navigation } from "./navigation";

export function Header() {
  const explorer = usePathname() === "/explore";
  return (
    <header
      className={`relative z-10 border-b border-line bg-white ${explorer ? "tracker-header" : ""}`}
    >
      <div className="wrap flex min-h-17 flex-wrap items-center justify-between gap-x-2 md:min-h-20">
        <div className="min-w-[min(100%,10rem)] flex-1">
          <Link
            href="/"
            className="flex min-h-11 w-fit items-center gap-2 text-balance leading-tight font-bold tracking-tight min-[24rem]:text-lg md:gap-2.5 lg:text-xl"
          >
            <Crest size={56} className="size-[44px] md:size-[52px] lg:size-[56px]" />
            Zaria Federal Constituency
          </Link>
        </div>
        <Navigation />
      </div>
    </header>
  );
}
