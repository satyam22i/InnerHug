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
import ConsentPopup from '@/components/ConsentPopup';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Google Analytics GA4 */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-W2CGYTHS44"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-W2CGYTHS44');
          `}
        </Script>
      </head>
      <body className={`${inter.variable} ${playfair.variable} ${caveat.variable} font-sans bg-[#0a0710] text-gray-100 antialiased selection:bg-purple-500/30 min-h-screen flex flex-col overflow-x-hidden w-full`}>
        <main className="flex-grow flex flex-col w-full relative overflow-x-hidden">
          {children}
        </main>
        <Footer />

        {/* Clear old MongoDB user cache from localStorage */}
        <script dangerouslySetInnerHTML={{ __html: `
            try {
              var staleUser = localStorage.getItem('user');
              if (staleUser) {
                var parsed = JSON.parse(staleUser);
                if (parsed && parsed._id && parsed._id.length === 24) {
                  localStorage.removeItem('user');
                }
              }
            } catch(e) {}
          `}} 
        />

        {/* Consent Popup — existing users see this once after policy update */}
        <ConsentPopup />
        <script dangerouslySetInnerHTML={{ __html: `
    setTimeout(function() {
      console.log(
        "%c Hey, Stop",
        "color: #a855f7; font-family: sans-serif; font-size: 48px; font-weight: 900;"
      );
      console.log(
        "%c just looking around here won't do anything.",
        "font-size: 17px; font-family: sans-serif; font-weight: bold; color: #ffffff;"
      );
      console.log(
        "%cThis is a developer tool built into your browser. It's completely harmless to open — but if anyone asked you to paste or type something here, please don't. That's the only way things can go wrong, and it's a common trick scammers use to get into accounts.",
        "font-size: 15px; font-family: sans-serif; color: #d1d5db; line-height: 1.8;"
      );
      console.log(
        "%cInnerHug will never ask you to use this console for anything.",
        "font-size: 15px; font-family: sans-serif; color: #a855f7; font-weight: bold;"
      );
      console.log(
        "%c🔒 You're safe. Close this and carry on!",
        "font-size: 13px; font-family: sans-serif; color: #9ca3af; font-style: italic;"
      );
    }, 800);
  `}}
        />
      </body>
    </html>
  );
}