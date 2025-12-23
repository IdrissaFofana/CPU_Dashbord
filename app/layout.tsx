import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { MswInit } from "@/components";
import { ThemeProvider } from "@/contexts/ThemeContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CPU-PME | Dashboard",
  description: "Dashboard de gestion CPU-PME",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* Script inline pour éviter le FOUC (Flash Of Unstyled Content) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  // Thème clair/sombre
                  const theme = localStorage.getItem('theme') || 'system';
                  const resolved = theme === 'system' 
                    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
                    : theme;
                  if (resolved === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                  document.documentElement.style.colorScheme = resolved;

                  // Couleur de la sidebar
                  const sidebarColor = localStorage.getItem('sidebarColor') || 'green';
                  if (sidebarColor === 'dark') {
                    document.documentElement.classList.add('sidebar-dark');
                  } else {
                    document.documentElement.classList.remove('sidebar-dark');
                  }
                } catch (e) {
                  console.error("Failed to apply preferences from localStorage", e);
                }
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <MswInit>{children}</MswInit>
        </ThemeProvider>
      </body>
    </html>
  );
}
