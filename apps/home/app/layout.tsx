import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Yeseva_One } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const yeseva = Yeseva_One({
  weight: "400",
  subsets: ["latin", "vietnamese"],
  variable: "--font-yeseva",
});

const beVietnam = Be_Vietnam_Pro({
  weight: ["400", "600"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-be-vietnam",
});

const title = "Everus | Thiệp cưới online";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description: site.description,
    url: "/",
    siteName: site.name,
    locale: "vi_VN",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#f9d9dc" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${yeseva.variable} ${beVietnam.variable}`}>
      <body className="bg-blush font-sans text-leaf-deep antialiased">{children}</body>
    </html>
  );
}
