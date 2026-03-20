import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Anonymous Community',
  description: 'Share your thoughts anonymously and connect with others on InnerHug. All posts are AES-256 encrypted. Your identity is always protected.',
  alternates: { canonical: '/community' },
  robots: { index: false, follow: false }, // community is authenticated-only
};

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  return children;
}
