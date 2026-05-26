import { NextRequest, NextResponse } from 'next/server';
import { llmChat } from '@/lib/llm';

export async function POST(req: NextRequest) {
  const { chatLogs } = await req.json();
  if (!chatLogs) {
    return NextResponse.json({ error: '请提供聊天记录' }, { status: 400 });
  }

  const messages = [
    {
      role: 'system',
      content: `你是一个角色分析师。请分析以下对话记录，提取说话者A的性格特征。
输出严格的JSON格式（不要输出其他内容）：
{
  "suggestedName": "基于特征的建议名字",
  "personality": "性格特征描述（2-3句话）",
  "speakingStyle": "说话风格（语气、用词习惯、句式特点）",
  "background": "可推断的背景故事",
  "values": "核心价值观",
  "quirks": "口头禅或独特习惯"
}`,
    },
    { role: 'user', content: `对话记录：\n---\n${chatLogs}\n---` },
  ];

  const res = await llmChat(messages, {
    temperature: 0.3,
    responseFormat: { type: 'json_object' },
  });
  const d = await res.json();
  const content = d.choices?.[0]?.message?.content || '{}';
  return NextResponse.json(JSON.parse(content));
}
