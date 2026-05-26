'use client';

import { useState } from 'react';
import { DistillResult } from '@/lib/types';

interface TabDistillProps { onSave: (data: Record<string, string>) => void; }

export default function TabDistill({ onSave }: TabDistillProps) {
  const [chatLogs, setChatLogs] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DistillResult | null>(null);
  const [error, setError] = useState('');

  const distill = async () => {
    if (!chatLogs.trim()) return;
    setAnalyzing(true); setError('');
    try {
      const res = await fetch('/api/distill', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatLogs: chatLogs.trim() }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '分析失败');
      setResult(data);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : '分析失败'); }
    finally { setAnalyzing(false); }
  };

  return (
    <div>
      <p className="ghost-text text-xs mb-4">粘贴一段聊天记录，提取说话者的灵魂特征。</p>
      <div className="mb-4">
        <label className="block text-[10px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'rgba(180,170,150,0.45)' }}>聊天记录</label>
        <textarea value={chatLogs} onChange={(e) => setChatLogs(e.target.value)} placeholder="在此粘贴聊天记录..." rows={8} className="modal-input w-full text-sm resize-y" />
      </div>
      {!result && (
        <div className="flex justify-end mb-4">
          <button onClick={distill} disabled={analyzing || !chatLogs.trim()} className="ghost-btn">{analyzing ? '分析中...' : '分析提取'}</button>
        </div>
      )}
      {error && <p className="text-red-400/60 text-xs mb-4">{error}</p>}
      {result && (
        <div>
          <h3 className="text-sm font-semibold italic mb-4" style={{ color: 'rgba(238,232,218,0.75)', fontFamily: "'Noto Serif SC', serif" }}>提取结果 — 请确认</h3>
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
            <button onClick={() => onSave({ name: result.suggestedName || '未命名', avatar: '💬', personality: result.personality || '', speakingStyle: result.speakingStyle || '', background: result.background || '', values: result.values || '', quirks: result.quirks || '' })} className="ghost-btn">确认召唤</button>
          </div>
        </div>
      )}
    </div>
  );
}
