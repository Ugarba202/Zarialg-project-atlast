import { ArrowRight, CircleHelp, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CategoryIndex } from "@/components/category-index";
import { ActionLink } from "@/components/ui/action-link";

export default function Home() {
  return (
    <>
      <section aria-labelledby="home-title" className="hero">
        <Image
          src="/images/abbas-tajudeen.jpg"
          alt="Abbas Tajudeen seated at the Speaker’s desk in the House of Representatives"
          fill
          sizes="(max-width: 1440px) 1440px, 100vw"
          preload
          className="hero-photo"
        />
        <div className="wrap hero-copy">
          <p className="hero-titles">
            The Speaker <span aria-hidden>·</span> Iyan Zazzau
          </p>
          <h1 id="home-title" className="hero-name">
            Rt. Hon. Abbas Tajudeen
          </h1>
          <p className="hero-purpose">Zaria Federal Constituency Projects</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:gap-x-8">
            <ActionLink href="/explore">Explore projects</ActionLink>
            <Link href="/about" className="text-link">
              <CircleHelp size={19} aria-hidden />
              How it works
            </Link>
          </div>
        </div>
      </section>
      <CategoryIndex />
      <aside className="wrap pb-10" aria-label="Publication status">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-mist px-5 py-4 md:px-7 md:py-5">
          <div className="flex flex-1 basis-96 items-start gap-3.5">
            <ShieldCheck className="mt-0.5 shrink-0 text-forest" size={24} aria-hidden />
            <div>
              <h2 className="font-semibold">About the data</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Review locations and fictional examples are kept separate. Each project needs
                supporting evidence and approval before publication.
              </p>
            </div>
          </div>
          <Link href="/about#methodology" className="text-link">
            View methodology <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      </aside>
    </>
  );
}
