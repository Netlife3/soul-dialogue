'use client';

import { useState, useCallback } from 'react';
import { Post } from '@/lib/types';

export function usePosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch('/api/posts');
      const data = await res.json();
      if (data.posts) {
        setPosts(data.posts);
      }
    } catch {
      /* keep current state */
    } finally {
      setLoading(false);
    }
  }, []);

  const addPost = useCallback((post: Post) => {
    setPosts((prev) => [post, ...prev]);
  }, []);

  const updatePostReactions = useCallback((postId: string, reactions: Post['reactions']) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, reactions } : p))
    );
  }, []);

  return { posts, loading, fetchPosts, addPost, updatePostReactions };
}
