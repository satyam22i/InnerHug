import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your InnerHug dashboard — chat with your AI companions, track your mood, and manage your wellness journey.',
  alternates: { canonical: '/dashboard' },
  robots: { index: false, follow: false }, // dashboard is private
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
