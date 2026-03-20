import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Read the Terms and Conditions governing use of InnerHug — your AI-powered emotional wellness platform. Know your rights and responsibilities.',
  alternates: { canonical: '/terms-conditions' },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
