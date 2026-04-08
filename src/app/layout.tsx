import type { Metadata } from 'next';
import { Inter, Playfair_Display, Caveat } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat' });

import Script from 'next/script';

export const metadata: Metadata = {
  title: {
    default: 'InnerHug — Emotional Wellness & AI Support',
    template: '%s | InnerHug',
  },
  description:
    'InnerHug is an AI-powered emotional wellness platform offering empathetic, non-judgmental support through companions Buddy, Sage, and Mother. Find your safe space today.',
  metadataBase: new URL('https://innerhug.in'),
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://innerhug.in',
    siteName: 'InnerHug',
    title: 'InnerHug — Emotional Wellness & AI Support',
    description:
      'Find emotional support, self-care tools, and an anonymous community on InnerHug — your safe space for emotional support.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'InnerHug — Your Safe Space' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'InnerHug — Emotional Wellness & AI Support',
    description: 'Find your safe space for emotional support with AI companions Buddy, Sage, and Mother.',
    images: ['/og-image.png'],
  },
  robots: { index: true, follow: true },
  keywords: [
    'emotional support', 'emotional support', 'AI companion', 'anxiety relief',
    'self care', 'mental health', 'InnerHug', 'anonymous community',
  ],
};

import Footer from '@/components/Footer';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} ${caveat.variable} font-sans bg-[#0a0710] text-gray-100 antialiased selection:bg-purple-500/30 min-h-screen flex flex-col overflow-x-hidden w-full`}>
        <main className="flex-grow flex flex-col w-full relative overflow-x-hidden">
          {children}
        </main>
        <Footer />
        <Script 
          src="https://app.referralrocket.io/widget/widgetIndex.js"
          strategy="afterInteractive"
          data-campaign-id="TlYCm59e"
        />
      </body>
    </html>
  );
}
