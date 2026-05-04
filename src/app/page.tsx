import { Metadata } from 'next';
import HomePage from './HomePage';

export const metadata: Metadata = {
  title: 'InnerHug - AI Mental Wellness Companion | Safe Space to Talk',
  description: 'InnerHug offers AI companions for emotional support, anxiety relief and mental wellness. Talk freely, judgment-free, available 24/7. Start free — no signup needed.',
  keywords: [
    'AI mental wellness', 'AI companion anxiety', 'emotional support app India',
    'mental health AI', 'safe space to talk', 'AI therapy alternative',
    'talk to AI about feelings', 'free emotional support online',
    'anxiety relief app', 'mental wellness India'
  ],
  openGraph: {
    title: 'InnerHug - AI Mental Wellness Companion',
    description: 'Meet beautiful AI companions designed to deeply listen, uniquely comfort, and gently guide you without judgment.',
    url: 'https://www.innerhug.in',
    siteName: 'InnerHug',
    images: [{ url: '/hero-bg.png', width: 1200, height: 630, alt: 'InnerHug AI Mental Wellness Platform' }],
    type: 'website',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'InnerHug - AI Mental Wellness Companion',
    description: 'Talk to empathetic AI companions for anxiety relief and emotional support. Free, private, judgment-free.',
    images: ['/hero-bg.png'],
  },
  alternates: {
    canonical: 'https://www.innerhug.in',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

// ── Schema Markup (JSON-LD) ───────────────────────────────────────────────────
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'InnerHug',
  applicationCategory: 'HealthApplication',
  operatingSystem: 'Web',
  description: 'AI-powered mental wellness companion for emotional support, anxiety relief and self-care.',
  url: 'https://www.innerhug.in',
  inLanguage: 'en-IN',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR', description: 'Free basic plan available' },
  author: { '@type': 'Organization', name: 'InnerHug', url: 'https://www.innerhug.in' },
  aggregateRating: { '@type': 'AggregateRating', ratingValue: '4.8', ratingCount: '120' },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePage />
    </>
  );
}