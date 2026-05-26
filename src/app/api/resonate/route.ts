import { NextRequest, NextResponse } from 'next/server';
import { loadData, saveData } from '@/lib/data';
import { llmChat } from '@/lib/llm';
import { buildResonancePrompt } from '@/lib/resonance';
import { Reaction } from '@/lib/types';
import { MAX_POSTS } from '@/lib/constants';
import crypto from 'crypto';

function uuid() {
  return crypto.randomUUID();
}

export async function POST(req: NextRequest) {
  const { content } = await req.json();
  if (!content || !content.trim()) {
    return NextResponse.json({ error: '请写下你想说的话' }, { status: 400 });
  }

  const data = loadData();
  const personas = data.personas;
  if (personas.length === 0) {
    return NextResponse.json({ error: '还没有创建任何角色' }, { status: 400 });
  }

  const postId = uuid();
  const reactions: Reaction[] = [];

  if (!data.posts) data.posts = [];

  // Process all personas and collect reactions
  for (const persona of personas) {
    try {
      const sysPrompt = buildResonancePrompt(persona, content.trim());
      const messages = [
        { role: 'system', content: sysPrompt },
        { role: 'user', content: `请判断这条动态是否与你产生共鸣："${content.trim()}"` },
      ];

      const llmRes = await llmChat(messages, {
        temperature: 0.7,
        stream: false,
        maxTokens: 200,
        responseFormat: { type: 'json_object' },
      });

      const d = await llmRes.json();
      const text = d.choices?.[0]?.message?.content || '{}';
      const parsed = JSON.parse(text);

      reactions.push({
        personaId: persona.id,
        personaName: persona.name,
        personaAvatar: persona.avatar || '🤖',
        resonated: !!parsed.resonated,
        comment: parsed.resonated ? parsed.comment || '' : '',
      });
    } catch {
      reactions.push({
        personaId: persona.id,
        personaName: persona.name,
        personaAvatar: persona.avatar || '🤖',
        resonated: false,
        comment: '',
      });
    }
  }

  const post = {
    id: postId,
    content: content.trim(),
    timestamp: Date.now(),
    reactions,
  };

  data.posts.unshift(post);
  if (data.posts.length > MAX_POSTS) data.posts = data.posts.slice(0, MAX_POSTS);
  saveData(data);

  return NextResponse.json({ post }, { status: 201 });
}
