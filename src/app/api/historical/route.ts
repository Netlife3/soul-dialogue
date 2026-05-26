import { NextRequest, NextResponse } from 'next/server';
import { llmChat } from '@/lib/llm';

export async function POST(req: NextRequest) {
  const { figureName } = await req.json();
  if (!figureName) {
    return NextResponse.json({ error: '请输入人物名称或描述' }, { status: 400 });
  }

  const isHistorical = /^[秦汉唐宋元明清民国春秋战国隋五代十国].*|.*帝$|.*王$|.*后$/.test(figureName);

  const messages = [
    {
      role: 'system',
      content: `你是一位角色设计师。请根据"${figureName}"生成一个对话角色设定。
${isHistorical ? '注意：这似乎是一个历史人物，请基于真实史实，不要虚构。' : '根据名称或描述自由发挥，创造一个立体的角色。'}
输出严格的JSON格式（不要输出其他内容）：
{
  "suggestedName": "角色名字",
  "personality": "性格特征描述（2-3句话）",
  "speakingStyle": "说话风格（语气、用词习惯、句式特点）",
  "background": "背景故事",
  "values": "核心价值观",
  "quirks": "口头禅或独特习惯"
}`,
    },
    { role: 'user', content: `请为"${figureName}"生成角色设定。` },
  ];

  const res = await llmChat(messages, {
    temperature: 0.5,
    responseFormat: { type: 'json_object' },
  });
  const d = await res.json();
  const content = d.choices?.[0]?.message?.content || '{}';
  return NextResponse.json(JSON.parse(content));
}
