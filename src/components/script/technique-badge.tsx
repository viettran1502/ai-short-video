"use client";

// Technique badge component - colored labels for script techniques
// Maps Vietnamese technique names to styled badges

import { cn } from "@/lib/utils";
import { TECHNIQUE_BADGE_COLORS, getTechniqueByLabel, type TechniqueType } from "@/lib/prompts";

interface TechniqueBadgeProps {
  technique: string; // Vietnamese label like "LẬT NHẬN THỨC"
  size?: "sm" | "md";
  className?: string;
}

export function TechniqueBadge({
  technique,
  size = "sm",
  className,
}: TechniqueBadgeProps) {
  // Try to match the technique to get colors
  const techniqueKey = getTechniqueByLabel(technique);

  // Default colors if no match
  const colors = techniqueKey
    ? TECHNIQUE_BADGE_COLORS[techniqueKey]
    : { bg: "bg-gray-100", text: "text-gray-700", border: "border-gray-200", label: technique };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-medium whitespace-nowrap",
        colors.bg,
        colors.text,
        colors.border,
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs",
        className
      )}
    >
      {technique}
    </span>
  );
}

// Render multiple technique badges from a string containing [TECHNIQUE] patterns
export function TechniqueBadges({
  content,
  size = "sm",
  className,
}: {
  content: string;
  size?: "sm" | "md";
  className?: string;
}) {
  // Extract all [TECHNIQUE] patterns
  const techniquePattern = /\[([^\]]+)\]/g;
  const matches = content.match(techniquePattern);

  if (!matches || matches.length === 0) return null;

  // Get unique techniques
  const uniqueTechniques = [...new Set(matches.map((m) => m.slice(1, -1)))];

  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {uniqueTechniques.map((technique, index) => (
        <TechniqueBadge key={index} technique={technique} size={size} />
      ))}
    </div>
  );
}

// CSS classes for technique badges (to be added to globals.css)
export const TECHNIQUE_BADGE_CSS = `
/* Technique badge colors */
.technique-badge-red {
  @apply inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-700 border border-red-200;
}
.technique-badge-orange {
  @apply inline-flex items-center rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-medium text-orange-700 border border-orange-200;
}
.technique-badge-purple {
  @apply inline-flex items-center rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-medium text-purple-700 border border-purple-200;
}
.technique-badge-blue {
  @apply inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-700 border border-blue-200;
}
.technique-badge-yellow {
  @apply inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-[10px] font-medium text-yellow-700 border border-yellow-200;
}
.technique-badge-green {
  @apply inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700 border border-green-200;
}
.technique-badge-pink {
  @apply inline-flex items-center rounded-full bg-pink-100 px-2 py-0.5 text-[10px] font-medium text-pink-700 border border-pink-200;
}
.technique-badge-red-dark {
  @apply inline-flex items-center rounded-full bg-red-200 px-2 py-0.5 text-[10px] font-medium text-red-800 border border-red-300;
}
.technique-badge-purple-light {
  @apply inline-flex items-center rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-medium text-purple-600 border border-purple-100;
}
.technique-badge-gray {
  @apply inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-700 border border-gray-200;
}
`;
