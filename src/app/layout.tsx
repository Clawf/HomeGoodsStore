import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

// A modern geometric sans, in line with the Addit-inspired direction. Variable
// font, so no explicit weights; exposed as a CSS variable and mapped to
// --font-sans in globals.css.
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jakarta',
});

export const metadata: Metadata = {
  title: 'Maison — Home goods discovery',
  description:
    'Search and browse a curated catalog of 4,000 home goods — forgiving, instant search across materials, brands, categories, and more.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${jakarta.variable} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
