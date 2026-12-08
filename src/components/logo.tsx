import Image from "next/image";
import Link from "next/link";
import markDark from "../../public/brand/mark-dark-bg.png";
import markLight from "../../public/brand/mark-light-bg.png";

/** The SwissVision eye mark with the "Home Optical Services" wordmark set beside it. */
export function Logo({ tone = "dark", href = "/" }: { tone?: "dark" | "light"; href?: string | null }) {
  const onDark = tone === "dark";
  const inner = (
    <span className="flex items-center gap-3">
      <Image
        src={onDark ? markDark : markLight}
        alt=""
        priority
        className="h-9 w-auto"
        sizes="80px"
      />
      <span className="flex flex-col leading-none">
        <span className={`font-sans text-[15px] font-extrabold tracking-[0.14em] ${onDark ? "text-ivory" : "text-ink"}`}>
          SWISS<span className="font-light text-brand">VISION</span>
        </span>
        <span className={`mt-1.5 whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.42em] ${onDark ? "text-ivory/55" : "text-ink/55"}`}>
          Home Optical Services
        </span>
      </span>
    </span>
  );
  if (!href) return inner;
  return (
    <Link href={href} aria-label="SwissVision Home Optical Services, home">
      {inner}
    </Link>
  );
}
