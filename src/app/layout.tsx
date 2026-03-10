import type { Metadata } from 'next';
import { Inter, Playfair_Display, Caveat } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat' });

export const metadata: Metadata = {
  title: 'InnerHug - Your Safe Space',
  description: 'An AI-powered peaceful companion platform offering empathetic, non-judgmental support from Buddy, Sage, and Mother.',
};

import Footer from '@/components/Footer';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} ${caveat.variable} font-sans bg-[#0a0710] text-gray-100 antialiased selection:bg-purple-500/30 min-h-screen flex flex-col`}>
        <main className="flex-grow flex flex-col w-full relative">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
