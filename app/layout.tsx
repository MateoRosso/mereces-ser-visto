import type { Metadata } from "next";
import { Archivo_Black, Geist, EB_Garamond } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const ebGaramond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["latin"],
});

const archivoBlack = Archivo_Black({
  variable: "--font-archivo-black",
  weight: "400",
  subsets: ["latin"],
});

const title = "MateoGraphics — Miniaturas que generan clics";
const description =
  "Portfolio de MateoGraphics. Editor de miniaturas para YouTube. Diseño impactante para creadores de contenido.";

export const metadata: Metadata = {
  metadataBase: new URL("https://mateographics.com"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "MateoGraphics", type: "website" },
  twitter: { card: "summary", title, description },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      // Lets Next jump to the top on navigation despite the CSS smooth scroll.
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${ebGaramond.variable} ${archivoBlack.variable} h-full antialiased`}
    >
      <body className="min-h-full overflow-x-hidden bg-[#030303]">{children}</body>
    </html>
  );
}
