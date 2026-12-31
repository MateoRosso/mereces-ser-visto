// Outlier scores copied from vidIQ, by YouTube video id: how many times its
// channel's usual views a video got. Thumbnails that share a video (A/B tests)
// share its score. To add or change one, edit lib/outliers.json.
import outliers from "@/lib/outliers.json";

const MIN_SCORE = 2;

/** The outlier score of a video, or undefined when it is not an outlier. */
export function outlierOf(videoUrl: string): number | undefined {
  const id = new URL(videoUrl).searchParams.get("v") ?? "";
  const score = (outliers as Record<string, number>)[id];
  return score >= MIN_SCORE ? score : undefined;
}

/** Written like vidIQ in Spanish: 24.6 -> "24,6x". */
export const formatOutlier = (score: number) =>
  `${score.toLocaleString("es-AR", { maximumFractionDigits: 1 })}x`;
