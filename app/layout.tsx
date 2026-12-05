import type { Metadata, Viewport } from "next";
import { Anton, Antonio, Archivo, Permanent_Marker } from "next/font/google";
import "./globals.css";

const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin"] });
const antonio = Antonio({ variable: "--font-antonio", weight: "700", subsets: ["latin"] });
const archivo = Archivo({ variable: "--font-archivo", weight: ["400", "600", "800", "900"], subsets: ["latin"] });
const marker = Permanent_Marker({ variable: "--font-marker", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Inscrição — AVL Avalanche",
  description: "Inscreva-se no AVL Avalanche, dia 19/12 às 17h.",
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#1e437a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${anton.variable} ${antonio.variable} ${archivo.variable} ${marker.variable}`}
    >
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
