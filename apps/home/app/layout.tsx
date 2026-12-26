import type { Metadata, Viewport } from "next";
import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource/great-vibes/latin.css";
import "@fontsource/great-vibes/vietnamese.css";
import "@fontsource/be-vietnam-pro/latin-400.css";
import "@fontsource/be-vietnam-pro/vietnamese-400.css";
import "@fontsource/be-vietnam-pro/latin-500.css";
import "@fontsource/be-vietnam-pro/vietnamese-500.css";
import { site } from "@/lib/site";
import "./globals.css";

const title = "Everus | Thiệp cưới online thiết kế riêng";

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
    images: [{ url: "/images/loi-moi.webp", alt: "Thiệp cưới online Everus" }],
  },
};

export const viewport: Viewport = { themeColor: "#fffaf5" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
