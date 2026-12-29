import { cn } from "@/lib/utils";

/** Round channel picture, or its initial when there is none. 40px by default. */
export function ChannelAvatar({
  channel,
  avatar,
  className,
}: {
  channel: string;
  avatar?: string;
  className?: string;
}) {
  const shape = cn("size-10 shrink-0 rounded-full bg-[var(--surface-hover)]", className);
  return avatar ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={avatar} alt="" width={40} height={40} referrerPolicy="no-referrer" className={shape} />
  ) : (
    <span aria-hidden className={cn("flex items-center justify-center text-lg font-semibold", shape)}>
      {channel.charAt(0).toUpperCase()}
    </span>
  );
}
