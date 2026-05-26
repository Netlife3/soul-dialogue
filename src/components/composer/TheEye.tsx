'use client';

import { useRef, useEffect, useState } from 'react';
import { Persona } from '@/lib/types';

interface TheEyeProps {
  personas: Persona[];
  content: string;
  onContentChange: (value: string) => void;
  onSubmit: () => void;
  isPosting: boolean;
}

export default function TheEye({ personas, content, onContentChange, onSubmit, isPosting }: TheEyeProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [glowIntensity, setGlowIntensity] = useState(0);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  /* 眼的光晕随内容长度微微增强 */
  useEffect(() => {
    const len = content.length;
    if (len === 0) setGlowIntensity(0);
    else if (len < 30) setGlowIntensity(1);
    else if (len < 100) setGlowIntensity(2);
    else setGlowIntensity(3);
  }, [content]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isPosting && content.trim()) onSubmit();
    }
  };

  const eyeGlowStyle = {
    boxShadow: [
      /* base */
      `0 0 50px rgba(210,155,65,0.10)`,
      /* 随内容增强 */
      glowIntensity >= 1 ? `0 0 80px rgba(210,155,65,0.06)` : '',
      glowIntensity >= 2 ? `0 0 120px rgba(210,180,140,0.04)` : '',
      glowIntensity >= 3 ? `0 0 180px rgba(210,180,140,0.03)` : '',
      /* inset微光 */
      `inset 0 1px 0 rgba(255,255,255,0.015)`,
    ]
      .filter(Boolean)
      .join(', '),
  };

  return (
    <div className="w-full flex justify-center">
      <div
        className="the-eye rounded-lg"
        style={{
          width: 'min(540px, 90vw)',
          padding: '32px 36px',
          ...eyeGlowStyle,
        }}
      >
        <textarea
          ref={ref}
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="此刻，你在想什么？"
          disabled={isPosting}
          className="eye-input"
          rows={3}
        />

        <div className="flex items-center justify-between mt-6">
          <span className="ghost-text text-xs">
            {personas.length > 0
              ? `${personas.length} 个灵魂在此倾听`
              : '还没有灵魂存在'}
          </span>

          <button
            onClick={onSubmit}
            disabled={!content.trim() || isPosting}
            className="ghost-btn"
          >
            {isPosting ? '降灵中...' : '投入深海'}
          </button>
        </div>
      </div>
    </div>
  );
}
