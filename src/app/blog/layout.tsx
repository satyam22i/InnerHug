import GlobalHeader from '@/components/GlobalHeader';

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full">
      <div className="absolute top-0 left-0 right-0 w-full z-50">
        <GlobalHeader />
      </div>
      {children}
    </div>
  );
}
