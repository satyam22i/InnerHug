'use client';

import { useEffect, useRef } from 'react';

export function ViewTracker({ postId }: { postId: string }) {
  const tracked = useRef(false);

  useEffect(() => {
    if (!tracked.current) {
      tracked.current = true;
      fetch(`/api/blogs/${postId}/view`, { method: 'POST' }).catch(() => {});
    }
  }, [postId]);

  return null;
}
