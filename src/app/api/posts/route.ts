import { NextResponse } from 'next/server';
import { loadData } from '@/lib/data';
import { MAX_POSTS } from '@/lib/constants';

export async function GET() {
  const data = loadData();
  const posts = data.posts || [];
  return NextResponse.json({ posts: posts.slice(0, MAX_POSTS) });
}
