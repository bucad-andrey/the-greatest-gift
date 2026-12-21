import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const playfairDisplay = localFont({
  src: "./fonts/playfair-display-latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-playfair",
  display: "swap",
});

const plusJakartaSans = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B1120",
};

export const metadata: Metadata = {
  title: "The Greatest Gift — A Christmas Story",
  description:
    "An interactive Christmas story celebrating the birth of Jesus and the gift of eternal life.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfairDisplay.variable} ${plusJakartaSans.variable} dark`}
    >
      <body className="bg-[#0B1120] text-[#FEF3C7] font-sans antialiased selection:bg-[#F59E0B]/30 selection:text-[#FEF3C7]">
        {children}
      </body>
    </html>
  );
}
