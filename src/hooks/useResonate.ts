'use client';

import { useState, useCallback } from 'react';
import { Post } from '@/lib/types';

interface UseResonateReturn {
  isPosting: boolean;
  pendingPostId: string | null;
  resonate: (content: string, onSuccess: (post: Post) => void) => Promise<void>;
}

export function useResonate(): UseResonateReturn {
  const [isPosting, setIsPosting] = useState(false);
  const [pendingPostId, setPendingPostId] = useState<string | null>(null);

  const resonate = useCallback(
    async (content: string, onSuccess: (post: Post) => void) => {
      setIsPosting(true);
      try {
        const res = await fetch('/api/resonate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || '发布失败');
        }

        const data = await res.json();
        onSuccess(data.post);
        setPendingPostId(data.post.id);
      } catch (e: unknown) {
        alert('发布失败: ' + (e instanceof Error ? e.message : '未知错误'));
        throw e;
      } finally {
        setIsPosting(false);
      }
    },
    []
  );

  return { isPosting, pendingPostId, resonate };
}
