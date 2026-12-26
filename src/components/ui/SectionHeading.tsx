import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl",
        className
      )}
    >
      <p
        className={cn(
          "mb-3 text-[11px] font-semibold uppercase tracking-[0.22em]",
          tone === "dark" ? "text-[#C4A477]" : "text-[#9F7F52]"
        )}
      >
        {eyebrow}
      </p>
      <h2
        className={cn(
          "font-editorial text-3xl font-medium leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.75rem]",
          tone === "dark" ? "text-[#F6F1E9]" : "text-[#32251F]"
        )}
      >
        {title}
      </h2>
      <div
        className={cn(
          "mt-4 h-[1px] w-14 bg-[#C4A477]",
          align === "center" ? "mx-auto" : ""
        )}
      />
      {description && (
        <p
          className={cn(
            "mt-4 text-sm leading-relaxed sm:text-base",
            tone === "dark" ? "text-[#D4C9BA]" : "text-[#655C54]"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
