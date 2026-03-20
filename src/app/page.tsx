import { Metadata } from 'next';
import HomePage from './HomePage';

export const metadata: Metadata = {
  title: 'InnerHug - AI Mental Wellness Companion | Safe Space to Talk',
  description: 'InnerHug offers AI companions for emotional support, anxiety relief and mental wellness. Talk freely, judgment-free, available 24/7. Start free — no signup needed.',
};

export default function Page() {
  return <HomePage />;
}
