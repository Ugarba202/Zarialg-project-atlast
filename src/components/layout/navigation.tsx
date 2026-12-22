"use client";

import { ChevronDown, Globe, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const pages = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/about", label: "About" },
];

export function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return (
    <div
      ref={container}
      className="ml-auto flex shrink-0 items-center gap-1 md:gap-8"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        className="order-last grid size-[44px] place-items-center rounded-md hover:bg-mist md:hidden"
        type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-controls="navigation"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav
        id="navigation"
        aria-label="Main"
        className={`absolute inset-x-0 top-full border-y border-line bg-white px-5 py-3 shadow-md md:static md:flex md:gap-8 md:border-0 md:p-0 md:shadow-none ${open ? "block" : "hidden"}`}
      >
        {pages.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="nav-link"
            aria-current={pathname === href ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {pathname === "/explore" && href === "/explore" ? "Explore projects" : label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center md:border-l md:border-line md:pl-7">
        <label className="relative flex min-h-11 min-w-11 items-center justify-center gap-1.5 text-sm font-medium sm:gap-2">
          <Globe size={18} aria-hidden />
          <span className="hidden sm:inline">English</span>
          <span className="hidden min-[22rem]:inline sm:hidden">EN</span>
          <ChevronDown size={15} aria-hidden />
          <select
            aria-label="Interface language"
            className="absolute inset-0 w-full cursor-pointer opacity-0"
            defaultValue="en"
          >
            <option value="en">English</option>
            <option value="ha" disabled>
              Hausa (pending review)
            </option>
          </select>
        </label>
      </div>
    </div>
  );
}
