'use client';

import { Persona } from '@/lib/types';

interface SoulConstellationProps {
  personas: Persona[];
  onEdit: (persona: Persona) => void;
  onDelete: (persona: Persona) => void;
  onAdd: () => void;
}

const AURAS = [
  'rgba(210,180,140,0.30)',
  'rgba(180,150,210,0.28)',
  'rgba(140,180,210,0.28)',
  'rgba(210,140,160,0.28)',
  'rgba(180,200,160,0.28)',
  'rgba(210,160,120,0.28)',
  'rgba(160,170,210,0.28)',
  'rgba(200,160,190,0.28)',
  'rgba(170,190,200,0.28)',
  'rgba(210,180,150,0.28)',
  'rgba(190,160,200,0.28)',
  'rgba(150,190,200,0.28)',
];

export default function SoulConstellation({ personas, onEdit, onDelete, onAdd }: SoulConstellationProps) {
  const visible = personas.slice(0, 10);

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 max-w-[540px] mx-auto mb-6">
      {visible.map((persona, i) => {
        const aura = AURAS[i % AURAS.length];

        return (
          <div
            key={persona.id}
            className="relative group"
            style={{
              animation: `spiritOrbit 7s ease-in-out ${i * 0.35}s infinite`,
            }}
          >
            {/* 光晕 */}
            <div
              className="absolute rounded-full"
              style={{
                width: 42,
                height: 42,
                boxShadow: `0 0 16px ${aura}, 0 0 32px ${aura}`,
                animation: `lightBreathe 4s ease-in-out ${i * 0.45}s infinite`,
              }}
            />

            {/* 光体按钮 */}
            <button
              className="soul-light relative group"
              onClick={() => onEdit(persona)}
              onContextMenu={(e) => {
                e.preventDefault();
                onDelete(persona);
              }}
              title={persona.name}
            >
              {persona.avatar || '✦'}
            </button>

            {/* 名字 — 悬停才显 */}
            <div
              className="absolute left-1/2 -translate-x-1/2 -bottom-7
                         pointer-events-none opacity-0 group-hover:opacity-100
                         transition-opacity duration-500"
            >
              <span className="ghost-text text-[10px] whitespace-nowrap">{persona.name}</span>
            </div>
          </div>
        );
      })}

      {/* + 创建 */}
      <div
        className="relative"
        style={{ animation: 'spiritOrbit 8s ease-in-out 2s infinite' }}
      >
        <button
          onClick={onAdd}
          className="soul-light text-white/10 hover:text-white/35"
          title="召唤新灵魂"
        >
          +
        </button>
      </div>
    </div>
  );
}
