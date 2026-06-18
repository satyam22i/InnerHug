'use client';

import { useEffect, useRef } from 'react';

interface GoogleAdSenseProps {
  adSlot?: string;
  adFormat?: string;
  fullWidthResponsive?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * GoogleAdSense component — renders an individual AdSense ad unit.
 * Used exclusively on /blog/* pages.
 *
 * adSlot: Your specific ad unit slot ID (from AdSense dashboard).
 * Leave adSlot empty or use 'auto' for auto ads.
 */
export default function GoogleAdSense({
  adSlot = '',
  adFormat = 'auto',
  fullWidthResponsive = true,
  className = '',
  style,
}: GoogleAdSenseProps) {
  const adRef = useRef<HTMLModElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    try {
      // Push the ad after hydration
      (window as any).adsbygoogle = (window as any).adsbygoogle || [];
      (window as any).adsbygoogle.push({});
    } catch (e) {
      // silently ignore in dev / ad-blocker envs
    }
  }, []);

  return (
    <div
      className={`google-adsense-container w-full overflow-hidden ${className}`}
      style={{ minHeight: 90, ...style }}
      aria-label="Advertisement"
    >
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: 'block', width: '100%', ...(style || {}) }}
        data-ad-client="ca-pub-6160667261336701"
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive={fullWidthResponsive ? 'true' : 'false'}
      />
    </div>
  );
}
