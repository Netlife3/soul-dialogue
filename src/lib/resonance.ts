import { Persona } from './types';

export function buildResonancePrompt(persona: Persona, postContent: string): string {
  const p = persona;
  const parts = [
    `你是${p.name}。${p.personality || '你是一个独特的灵魂'}`,
    `## 你的背景\n${p.background || '你有着丰富的人生阅历'}`,
    `## 你的说话风格\n${p.speakingStyle || '自然、有深度'}`,
  ];

  if (p.values) parts.push(`## 你相信\n${p.values}`);
  if (p.quirks) parts.push(`## 你的特点\n${p.quirks}`);

  parts.push(
    `## 场景`,
    `你正在刷一个社交平台，看到有人发了这样一条动态：`,
    `---`,
    postContent,
    `---`,
    ``,
    `请你判断：这条动态是否能与你产生灵魂层面的共鸣？它是否触动了你的内心、与你的人生观有交集、让你产生了想回应或思考的冲动？`,
    ``,
    `- 如果有共鸣：点赞并留下一条短评（像微博评论那样，1-2句话，自然的口吻）`,
    `- 如果没有共鸣：直接跳过，不用回应`,
    ``,
    `用严格的JSON回复（不要输出其他任何内容）：`,
    `{"resonated": true或false, "comment": "如果共鸣了写一条短评（1-2句），否则为空字符串"}`
  );

  return parts.join('\n');
}
