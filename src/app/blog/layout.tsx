import GlobalHeader from '@/components/GlobalHeader';

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <GlobalHeader />
      {children}
    </>
  );
}
