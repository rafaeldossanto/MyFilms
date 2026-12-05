import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "My Films",
  description: "Encontre filmes nas suas assinaturas e assista a clássicos gratuitos no app.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "My Films",
    description: "Encontre filmes nas suas assinaturas e assista a clássicos gratuitos no app.",
    locale: "pt_BR",
    type: "website",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
