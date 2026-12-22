import {
  Bridge,
  BriefcaseBusiness,
  Droplets,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Road,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { categories, type CategoryId } from "@/lib/categories";

export const categoryStyles = {
  education: { Icon: GraduationCap, tone: "bg-[#e9f1fc] text-[#2b609f]" },
  roads: { Icon: Road, tone: "bg-[#fcf0df] text-[#b45e1d]" },
  bridges: { Icon: Bridge, tone: "bg-[#efecfa] text-[#6751a1]" },
  healthcare: { Icon: HeartPulse, tone: "bg-[#fce9e7] text-[#bb443a]" },
  water: { Icon: Droplets, tone: "bg-[#e2f4fa] text-[#11799c]" },
  energy: { Icon: Zap, tone: "bg-[#fff4ce] text-[#a96c08]" },
  inclusion: { Icon: HandHeart, tone: "bg-[#f8eaf3] text-[#a24578]" },
  skills: { Icon: BriefcaseBusiness, tone: "bg-[#e2f3eb] text-forest" },
} satisfies Record<CategoryId, { Icon: LucideIcon; tone: string }>;

export function CategoryIndex() {
  return (
    <section id="categories" aria-labelledby="category-title" className="wrap py-9 md:py-12">
      <h2 id="category-title" className="section-title">
        Browse by category
      </h2>
      <ul className="category-grid">
        {categories.map(({ id, label }) => {
          const { Icon, tone } = categoryStyles[id];
          return (
            <li key={id}>
              <Link href={`/explore?category=${id}`} className="category-link">
                <span className={`category-icon ${tone}`}>
                  <Icon size={27} strokeWidth={1.8} aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
