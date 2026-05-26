'use client';

import { useState } from 'react';
import { DistillResult } from '@/lib/types';

interface TabHistoricalProps { onSave: (data: Record<string, string>) => void; }

export default function TabHistorical({ onSave }: TabHistoricalProps) {
  const [figureName, setFigureName] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<DistillResult | null>(null);
  const [error, setError] = useState('');

  const generate = async () => {
    if (!figureName.trim()) return;
    setGenerating(true); setError('');
    try {
      const res = await fetch('/api/historical', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ figureName: figureName.trim() }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '生成失败');
      setResult(data);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : '生成失败'); }
    finally { setGenerating(false); }
  };

  return (
    <div>
      <p className="ghost-text text-xs mb-4">输入一个名字、代称或描述，召唤对应的灵魂。</p>
      <div className="mb-4">
        <label className="block text-[10px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'rgba(180,170,150,0.45)' }}>名称 / 描述</label>
        <input type="text" value={figureName} onChange={(e) => setFigureName(e.target.value)} placeholder="例如：苏轼、孤独的宇航员..." className="modal-input w-full text-sm" />
      </div>
      {!result && (
        <div className="flex justify-end mb-4">
          <button onClick={generate} disabled={generating || !figureName.trim()} className="ghost-btn">{generating ? '生成中...' : '生成灵魂'}</button>
        </div>
      )}
      {error && <p className="text-red-400/60 text-xs mb-4">{error}</p>}
      {result && (
        <div>
          <h3 className="text-sm font-semibold italic mb-4" style={{ color: 'rgba(238,232,218,0.75)', fontFamily: "'Noto Serif SC', serif" }}>生成结果 — 请确认</h3>
          {['suggestedName','personality','speakingStyle','background','values','quirks'].map((key) => (
            <div key={key} className="mb-3">
              <label className="block text-[10px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'rgba(180,170,150,0.45)' }}>
                {key === 'suggestedName' ? '名称' : key === 'speakingStyle' ? '说话风格' : key}
              </label>
              {key === 'suggestedName' ? (
                <input type="text" defaultValue={(result as unknown as Record<string,string>)[key] || ''} className="modal-input w-full text-sm" />
              ) : (
                <textarea defaultValue={(result as unknown as Record<string,string>)[key] || ''} rows={2} className="modal-input w-full text-sm resize-y" />
              )}
            </div>
          ))}
          <div className="flex justify-end mt-6">
            <button onClick={() => onSave({ name: result.suggestedName || '未命名', avatar: '🏛️', personality: result.personality || '', speakingStyle: result.speakingStyle || '', background: result.background || '', values: result.values || '', quirks: result.quirks || '' })} className="ghost-btn">确认召唤</button>
          </div>
        </div>
      )}
    </div>
  );
}
