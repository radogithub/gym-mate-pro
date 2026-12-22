import type { Metadata, Viewport } from "next";
import "./globals.css";

const TITLE = "Gym Mate Pro — Workout & Nutrition Coach for Indian Beginners";
const DESCRIPTION =
  "Simple gym and home workout plans, clear exercise form guides, and vegetarian-aware Indian meal and protein tracking. Built for beginners in India, works offline, no account needed.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "Gym Mate Pro",
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"],
    apple: [{ url: "/icons/icon-base.svg", type: "image/svg+xml" }],
  },
  appleWebApp: {
    capable: true,
    title: "Gym Mate Pro",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    siteName: "Gym Mate Pro",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_IN",
    images: [{ url: "/icons/icon-base.svg", width: 512, height: 512, alt: "Gym Mate Pro logo" }],
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/icons/icon-base.svg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#1A2129",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className="dark" data-accent="volt" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var accent = window.localStorage.getItem('gym-mate-pro:accent-theme');
                if (['volt','coral','teal','violet','grey','coffee','sand'].indexOf(accent) >= 0) {
                  document.documentElement.dataset.accent = accent;
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js')
                    .then(reg => console.log('SW registered:', reg.scope))
                    .catch(err => console.log('SW registration failed:', err));
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
