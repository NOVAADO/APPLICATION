import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";
import { Onboarding } from "@/components/Onboarding";

export const metadata: Metadata = {
  title: "Éclipse — Démonstration gratuite",
  description:
    "Découvre gratuitement 7 cartes du jeu Éclipse. Des gestes simples pour faire pause, à ton rythme. Sans inscription.",
  manifest: "/manifest.json",
  metadataBase: new URL("https://eclipse.novaado.ca"),
  openGraph: {
    title: "Éclipse — Démonstration gratuite",
    description:
      "Découvre gratuitement 7 cartes du jeu Éclipse. Des gestes simples pour faire pause, à ton rythme. Sans inscription.",
    url: "https://eclipse.novaado.ca",
    siteName: "Éclipse – NOVA ADO",
    images: [
      {
        url: "/og-eclipse-49-cartes.png",
        width: 1200,
        height: 630,
        alt: "Éclipse — 49 cartes pour faire pause. NOVA ADO",
        type: "image/png",
      },
    ],
    locale: "fr_CA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Éclipse — Démonstration gratuite",
    description:
      "Découvre gratuitement 7 cartes du jeu Éclipse. Des gestes simples pour faire pause, à ton rythme. Sans inscription.",
    images: ["/og-eclipse-49-cartes.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Éclipse",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0F172A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr-CA">
      <body className="antialiased">
        <main className="min-h-screen flex flex-col pb-20">
          {children}
        </main>
        <BottomNav />
        <Onboarding />
        <Toaster
          position="bottom-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#1E293B",
              color: "#F8FAFC",
              border: "1px solid rgba(148, 163, 184, 0.2)",
            },
          }}
        />
      </body>
    </html>
  );
}
