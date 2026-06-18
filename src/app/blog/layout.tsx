import GlobalHeader from '@/components/GlobalHeader';
import Script from 'next/script';

/**
 * Blog layout — wraps all /blog and /blog/[slug] pages.
 * The Google AdSense script is intentionally loaded HERE (not in root layout)
 * so it is ONLY active on blog routes.
 */
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full">
      {/* ── Google AdSense — blog pages only ── */}
      <Script
        id="google-adsense"
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6160667261336701"
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />

      <div className="absolute top-0 left-0 right-0 w-full z-50">
        <GlobalHeader />
      </div>
      {children}
    </div>
  );
}
