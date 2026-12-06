import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Unbounded } from "next/font/google";
import "./globals.css";

const unbounded = Unbounded({ variable: "--font-unbounded", weight: ["600", "800"], subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", weight: ["400", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Inscrição — AVL Avalanche",
  description: "Inscreva-se no AVL Avalanche, dia 19/12 às 17h.",
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#050506" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${unbounded.variable} ${spaceGrotesk.variable}`}
    >
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
