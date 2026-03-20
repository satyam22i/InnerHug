import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Plans & Pricing',
  description: 'Choose a plan that fits your needs. InnerHug offers a free Starter plan, Core at ₹199/mo, and Pro at ₹399/mo — unlimited emotional wellness support.',
  alternates: { canonical: '/pricing' },
  openGraph: {
    title: 'Plans & Pricing — InnerHug',
    description: 'Get unlimited emotional wellness support with InnerHug. Start free, upgrade when ready.',
    url: 'https://innerhug.in/pricing',
  },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
