import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import TopBar from "@/components/TopBar";
import { SettingsProvider } from "@/components/settings";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HealthLens — See your health clearly.",
  description:
    "Track and monitor your home health measurements: blood glucose, uric acid, cholesterol, weight, and blood pressure.",
};

export const viewport: Viewport = {
  themeColor: "#0f2b46",
  width: "device-width",
  initialScale: 1,
};

// Runs before paint to apply the saved theme, preventing a flash of the
// wrong theme on load. Mirrors the defaults in components/settings.tsx.
const themeScript = `
(function() {
  try {
    var t = localStorage.getItem('healthlens.theme');
    if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    if (t === 'dark') document.documentElement.classList.add('dark');
    var l = localStorage.getItem('healthlens.lang');
    document.documentElement.setAttribute('lang', l === 'en' ? 'en' : 'id');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full bg-canvas text-ink">
        <SettingsProvider>
          <div className="mx-auto min-h-screen w-full max-w-2xl px-4 pt-5 pb-28">
            <TopBar />
            {children}
          </div>
          <BottomNav />
        </SettingsProvider>
      </body>
    </html>
  );
}
