import Image from "next/image";

export const crestPath = "/images/constituency-crest.jpg";

export function Crest({ size, className = "" }: { size: number; className?: string }) {
  return (
    <Image
      src={crestPath}
      alt=""
      width={size}
      height={size}
      loading="eager"
      className={`shrink-0 [clip-path:inset(2%_round_12%)] ${className}`}
    />
  );
}
