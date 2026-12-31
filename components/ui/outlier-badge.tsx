import { formatOutlier } from "@/lib/outliers";
import { cn } from "@/lib/utils";

// vidIQ's scale: blue from 2x, purple from 5x, red from 10x. Blue and red are
// taken from its extension; the purple is approximate.
const colorOf = (score: number) => (score >= 10 ? "bg-[#b20041]" : score >= 5 ? "bg-[#8b3dff]" : "bg-[#0090ff]");

/** vidIQ-style pill with the outlier score of a video, e.g. "3,8x". */
export function OutlierBadge({ score }: { score: number }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2.5 text-sm leading-none font-semibold text-white",
        colorOf(score),
      )}
    >
      <span className="sr-only">Outlier: </span>
      {formatOutlier(score)}
    </span>
  );
}
