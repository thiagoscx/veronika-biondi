import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { getActiveClientId } from "@/lib/storyPlans";
import { allClientConfigs } from "@/data/clients";

const inter = Inter({ subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const id = getActiveClientId();
  const client = allClientConfigs.find((c) => c.id === id);
  const name = client?.name ?? "Marketizo";
  return {
    title: `${name} | Marketizo`,
    description: `Portal de entregáveis digitais — ${name} · Marketizo Assessoria`,
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body
        className={`${inter.className} bg-gray-50 text-gray-900 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
