import Image from "next/image";
import { cn } from "@/lib/utils";

interface ConstiqLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  showTagline?: boolean;
  darkText?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-9 w-9", px: 36, title: "text-lg", tag: "text-[9px]" },
  md: { box: "h-11 w-11", px: 44, title: "text-xl", tag: "text-[10px]" },
  lg: { box: "h-14 w-14", px: 56, title: "text-2xl", tag: "text-[11px]" },
  xl: { box: "h-20 w-20", px: 80, title: "text-3xl", tag: "text-xs" },
};

export function ConstiqLogo({
  size = "md",
  showText = true,
  showTagline = false,
  darkText = false,
  className,
}: ConstiqLogoProps) {
  const cfg = SIZE_MAP[size];

  return (
    <div className={cn("inline-flex items-center gap-3 select-none", className)}>
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-xl bg-[#F4F4F0] ring-1 ring-white/20 shadow-[0_6px_20px_rgba(0,0,0,0.35)]",
          cfg.box
        )}
      >
        <Image
          src="/logo.jpg"
          alt="CONSTIQ Official Logo"
          width={cfg.px}
          height={cfg.px}
          className="h-full w-full object-contain"
          priority
        />
      </div>
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-extrabold tracking-[0.14em]",
              cfg.title,
              darkText ? "text-[#06152D]" : "text-white"
            )}
          >
            CONST<span className="text-[#FF9D00]">IQ</span>
          </span>
          {showTagline && (
            <span
              className={cn(
                "mt-1 font-semibold tracking-[0.22em] uppercase",
                cfg.tag,
                darkText ? "text-[#263B55]" : "text-[#FFB52E]/90"
              )}
            >
              BUILD BEYOND LIMITS
            </span>
          )}
        </div>
      )}
    </div>
  );
}
