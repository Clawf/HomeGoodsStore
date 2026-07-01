import type { Metadata } from 'next';
import { Hanken_Grotesk, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

// Hanken Grotesk (display/UI/body) + IBM Plex Mono (labels/eyebrows/brand),
// the design's type pairing. Exposed as CSS variables and mapped to
// --font-sans / --font-mono in globals.css.
const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-hanken',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500'],
  variable: '--font-plex-mono',
});

export const metadata: Metadata = {
  title: 'Home Goods Store — Discovery',
  description:
    'Search and browse a curated catalog of 4,000 home goods — forgiving, instant search across materials, brands, categories, and more.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${hanken.variable} ${plexMono.variable} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
