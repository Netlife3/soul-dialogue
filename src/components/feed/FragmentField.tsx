'use client';

import { motion } from 'framer-motion';
import { Post, Reaction } from '@/lib/types';

/* 确定性伪随机 — 基于 index 生成稳定的"随机"值 */
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface FragmentFieldProps {
  posts: Post[];
  pendingPostId?: string | null;
}

export default function FragmentField({ posts, pendingPostId }: FragmentFieldProps) {
  if (posts.length === 0 && !pendingPostId) {
    return (
      <div className="flex flex-col items-center justify-center pt-40 text-center">
        <span className="ghost-text text-4xl mb-4" style={{ opacity: 0.06 }}>✦</span>
        <p className="ghost-text text-base">深海寂静</p>
        <p className="ghost-text text-xs mt-1">还没有碎片沉入</p>
      </div>
    );
  }

  return (
    <div className="w-full pb-48">
      {posts.map((post, i) => {
        const rand = seededRandom(post.id.charCodeAt(0) * 1000 + i * 137);
        const width = 400 + Math.floor(rand() * 160);   // 400-560px
        const offset = Math.floor(rand() * 60 - 30);      // -30 to +30px
        const spacer = 28 + Math.floor(rand() * 28);      // 28-56px
        const fog = Math.min(i, 4);

        return (
          <FragmentCard
            key={post.id}
            post={post}
            index={i}
            fog={fog}
            width={width}
            offset={offset}
            spacer={spacer}
            pending={post.id === pendingPostId}
          />
        );
      })}
    </div>
  );
}

/* ================================================================
   单枚碎片
   ================================================================ */
interface FragmentCardProps {
  post: Post;
  index: number;
  fog: number;
  width: number;
  offset: number;
  spacer: number;
  pending: boolean;
}

function FragmentCard({ post, fog, width, offset, spacer, pending }: FragmentCardProps) {
  const resonated = post.reactions.filter((r) => r.resonated);
  const withComments = resonated.filter((r) => r.comment?.trim());
  const isShort = post.content.length <= 40;

  /* 深度雾化 — 内联样式避免 Tailwind tree-shaking */
  const FOG_STYLES = [
    { opacity: 0.95, filter: 'brightness(1.00) blur(0px)' },
    { opacity: 0.82, filter: 'brightness(0.88) blur(0.4px)' },
    { opacity: 0.65, filter: 'brightness(0.72) blur(0.9px)' },
    { opacity: 0.48, filter: 'brightness(0.55) blur(1.4px)' },
    { opacity: 0.32, filter: 'brightness(0.40) blur(2.0px)' },
  ];
  const fogStyle = FOG_STYLES[Math.min(fog, 4)];

  return (
    <motion.div
      initial={{ opacity: 0, y: -30, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.25, 0, 0.15, 1] }}
      className="fragment rounded-sm"
      style={{
        ...fogStyle,
        width: `min(${width}px, 92vw)`,
        marginLeft: `calc(50% - ${width / 2}px + ${offset}px)`,
        marginBottom: spacer,
        padding: '22px 26px',
      }}
    >
      {/* 正文 */}
      <p
        className={`whitespace-pre-wrap break-words ${
          isShort
            ? 'text-2xl md:text-3xl leading-relaxed font-semibold'
            : 'text-[1.1rem] leading-[1.85]'
        }`}
        style={{ color: 'rgba(240,235,222,0.90)', fontFamily: "'Noto Serif SC', serif" }}
      >
        {post.content}
      </p>

      {/* 时间 */}
      <div className="mt-3 flex items-center gap-3">
        <span className="ghost-text text-[10px]" style={{ fontFamily: 'system-ui, sans-serif' }}>
          {formatDate(post.timestamp)}
        </span>
        {resonated.length > 0 && (
          <span className="ghost-text text-[10px]">♥ {resonated.length}</span>
        )}
      </div>

      {/* 共鸣 */}
      {resonated.length > 0 && (
        <div className="mt-4">
          {/* 头像列 */}
          <div className="flex items-center gap-2 flex-wrap mb-3">
            {resonated.map((r) => (
              <span
                key={r.personaId}
                className="w-6 h-6 rounded-full bg-white/[0.03]
                           flex items-center justify-center text-xs"
                title={r.personaName}
              >
                {r.personaAvatar || '✦'}
              </span>
            ))}
          </div>

          {/* 评论 */}
          {withComments.length > 0 && (
            <div className="space-y-2">
              {withComments.map((r, j) => (
                <div
                  key={r.personaId}
                  className="flex gap-3 px-3 py-2.5 rounded-sm"
                  style={{
                    background: 'rgba(10,8,18,0.30)',
                    boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.15)',
                    animation: `glowIn 0.4s ease-out ${j * 0.08}s both`,
                  }}
                >
                  <span className="w-6 h-6 rounded-full bg-white/[0.03]
                                   flex items-center justify-center text-xs flex-shrink-0">
                    {r.personaAvatar || '✦'}
                  </span>
                  <div className="min-w-0">
                    <span className="text-xs font-medium" style={{ color: 'rgba(220,210,190,0.70)' }}>
                      {r.personaName}
                    </span>
                    <p className="text-sm leading-relaxed mt-0.5 italic"
                       style={{ color: 'rgba(190,180,160,0.62)', fontFamily: "'Noto Serif SC', serif" }}>
                      {r.comment}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 无共鸣 */}
      {!pending && resonated.length === 0 && (
        <p className="ghost-text text-xs mt-3">
          这枚碎片没有引起回响
        </p>
      )}

      {/* 等待中 */}
      {pending && (
        <div className="flex items-center gap-2 mt-3">
          <span className="w-1 h-1 rounded-full bg-amber/30" style={{ animation: 'lightBreathe 1.4s ease-in-out 0s infinite' }} />
          <span className="w-1 h-1 rounded-full bg-amber/30" style={{ animation: 'lightBreathe 1.4s ease-in-out 0.2s infinite' }} />
          <span className="w-1 h-1 rounded-full bg-amber/30" style={{ animation: 'lightBreathe 1.4s ease-in-out 0.4s infinite' }} />
          <span className="ghost-text text-[10px] ml-1">灵魂正在阅读...</span>
        </div>
      )}
    </motion.div>
  );
}
