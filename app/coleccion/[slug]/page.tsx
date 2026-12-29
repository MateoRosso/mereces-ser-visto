import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ChannelAvatar } from "@/components/ui/channel-avatar";
import { CollectionGrid } from "@/components/ui/collection-grid";
import { CinematicFooter } from "@/components/ui/motion-footer";
import { COLLECTIONS, findCollection, thumbnailsOf } from "@/lib/collections";
import { formatSubscribers, VIDEO_STATS } from "@/lib/video-stats";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const dynamicParams = false;

export function generateStaticParams() {
  return COLLECTIONS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/coleccion/[slug]">): Promise<Metadata> {
  const collection = findCollection((await params).slug);
  if (!collection) return {};

  const title = `Miniaturas para ${collection.channel} — MateoGraphics`;
  const description = `Todas las miniaturas de YouTube que MateoGraphics diseñó para ${collection.channel}.`;
  const url = `/coleccion/${collection.slug}`;
  const [top] = thumbnailsOf(collection);
  const images = top ? [`${BASE}/work/full/${top}.webp`] : undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images, siteName: "MateoGraphics", type: "website" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function CollectionPage({ params }: PageProps<"/coleccion/[slug]">) {
  const collection = findCollection((await params).slug);
  if (!collection) notFound();

  const thumbnails = thumbnailsOf(collection);
  // Stop the build rather than publish an empty page: the site online stays as it was.
  if (thumbnails.length === 0 && process.env.NODE_ENV === "production") {
    throw new Error(
      `La colección "${collection.channel}" no tiene miniaturas. Revisá YOUTUBE_API_KEY y que el canal se siga llamando así en YouTube.`,
    );
  }

  const channel = VIDEO_STATS[thumbnails[0]];
  const items = thumbnails.map((slug, i) => {
    // Several designs can belong to one video: number them so their names differ.
    const { url, title } = VIDEO_STATS[slug];
    const version = thumbnails.slice(0, i).filter((other) => VIDEO_STATS[other].url === url).length + 1;
    return {
      src: `${BASE}/work/${slug}.webp`,
      alt: `Miniatura de "${title}"${version > 1 ? ` (versión ${version})` : ""}`,
    };
  });

  return (
    <>
      <main className="mx-auto min-h-screen w-full max-w-6xl px-4 pt-4 pb-[var(--section-space)] md:px-6">
        <Link href="/" className="btn btn-secondary h-11 rounded-full px-4 text-sm font-medium">
          <ArrowLeft className="size-4" aria-hidden />
          Volver al inicio
        </Link>

        <header className="my-10 flex flex-col items-center gap-3 text-center md:my-14">
          <ChannelAvatar channel={collection.channel} avatar={channel?.avatar} className="size-24" />
          <h1 className="text-display heading-section max-w-full break-words">{collection.channel}</h1>
          <p className="text-body">
            {channel?.subscribers !== undefined && `${formatSubscribers(channel.subscribers)} · `}
            {items.length === 1 ? "1 miniatura" : `${items.length} miniaturas`}
          </p>
        </header>

        <CollectionGrid items={items} />
      </main>

      <CinematicFooter />
    </>
  );
}
