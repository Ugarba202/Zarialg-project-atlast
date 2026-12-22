import { FileCheck2, MapPin, Images, Globe } from "lucide-react";
import type { Metadata } from "next";
import { ActionLink } from "@/components/ui/action-link";

export const metadata: Metadata = {
  title: "About the project tracker",
  description: "How we review sources, project locations and photographs.",
};

const principles = [
  {
    Icon: FileCheck2,
    title: "Sources and status",
    body: "Each record needs a public reference and approval for publication. Project status, funding and responsibility for the work each need their own evidence. A completion date alone cannot tell us whether a facility is operating.",
  },
  {
    Icon: MapPin,
    title: "Locations and roads",
    body: "A point marks a documented location. Approximate positions carry a label. A road needs a documented route before we can draw it. A project without coordinates can still appear in the list.",
  },
  {
    Icon: Images,
    title: "Photographs",
    body: "Reviewers check permission, captions and privacy before publishing images. A photograph alone cannot establish who funded a project or whether the work is complete.",
  },
  {
    Icon: Globe,
    title: "Maps and privacy",
    body: "Opening a live map sends map requests to Google. We do not request your device location. You can browse the list if the map is unavailable. The separate example view uses a fictional diagram.",
  },
];

export default function About() {
  return (
    <article className="wrap max-w-3xl py-12 md:py-18">
      <h1 className="display">About the project tracker</h1>
      <p className="lead mt-6">
        This guide covers public infrastructure in Zaria Federal Constituency. It is an independent
        demonstration with no published project records.
      </p>
      <p className="lead mt-4">
        The review map shows submitted points awaiting verification. Fictional examples have their
        own separate view. An empty category does not mean the community has no projects.
      </p>
      <p className="mt-6 leading-relaxed text-muted">
        The homepage photograph comes from the{" "}
        <a
          className="text-forest underline underline-offset-4"
          href="https://officeofthespeaker.ng/"
        >
          Office of the Speaker
        </a>
        . Its{" "}
        <a
          className="text-forest underline underline-offset-4"
          href="https://officeofthespeaker.ng/about-the-speaker/"
        >
          profile of Rt. Hon. Abbas Tajudeen
        </a>{" "}
        identifies him as Speaker of the House of Representatives, representative for Zaria Federal
        Constituency and holder of the traditional title of Iyan Zazzau.
      </p>
      <h2 className="section-title mt-12" id="methodology">
        How we review project information
      </h2>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {principles.map(({ Icon, title, body }) => (
          <li key={title} className="flex items-start gap-4 py-6 sm:gap-6">
            <Icon size={24} aria-hidden className="mt-0.5 shrink-0 text-forest" />
            <div>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{body}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-9">
        <ActionLink href="/explore">Explore projects</ActionLink>
      </div>
    </article>
  );
}
