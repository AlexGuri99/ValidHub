import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { afacad } from "@/lib/fonts";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ValidHub | The Immutable Review Platform",
  description: "Stop legacy platforms from manipulating your reputation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.addEventListener('error', function(e) {
                if (e.message && e.message.includes('ChunkLoadError')) {
                  window.location.reload();
                }
              });
              window.addEventListener('unhandledrejection', function(e) {
                if (e.reason && e.reason.message && e.reason.message.includes('ChunkLoadError')) {
                  window.location.reload();
                }
              });
            `,
          }}
        />
      </head>
      {/* Added afacad classes below */}
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${afacad.variable} ${afacad.className} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}