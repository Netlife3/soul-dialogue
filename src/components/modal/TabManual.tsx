'use client';

import { useState, useEffect } from 'react';
import { Persona } from '@/lib/types';

interface TabManualProps {
  persona?: Persona | null;
  onSave: (data: Record<string, string>) => void;
  isSaving: boolean;
}

const FIELDS = [
  { key: 'name', label: '名称', type: 'input', placeholder: '给角色起个名字...' },
  { key: 'avatar', label: '光体 (Emoji)', type: 'input', placeholder: '✨', maxLength: 4 },
  { key: 'personality', label: '灵魂特征', type: 'textarea', rows: 3, placeholder: '描述这个灵魂的特征...' },
  { key: 'speakingStyle', label: '说话风格', type: 'textarea', rows: 3, placeholder: '语气、用词、句式...' },
  { key: 'background', label: '背景', type: 'textarea', rows: 3, placeholder: '这个灵魂的经历...' },
  { key: 'values', label: '信仰', type: 'textarea', rows: 2, placeholder: '相信什么、追求什么...' },
  { key: 'quirks', label: '印记', type: 'textarea', rows: 2, placeholder: '独特的习惯或口头禅...' },
];

export default function TabManual({ persona, onSave, isSaving }: TabManualProps) {
  const [form, setForm] = useState<Record<string, string>>({
    name: '', avatar: '', personality: '', speakingStyle: '', background: '', values: '', quirks: '',
  });

  useEffect(() => {
    if (persona) {
      setForm({
        name: persona.name || '', avatar: persona.avatar || '',
        personality: persona.personality || '', speakingStyle: persona.speakingStyle || '',
        background: persona.background || '', values: persona.values || '', quirks: persona.quirks || '',
      });
    } else {
      setForm({ name: '', avatar: '', personality: '', speakingStyle: '', background: '', values: '', quirks: '' });
    }
  }, [persona]);

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <div>
      {FIELDS.map((f) => (
        <div key={f.key} className="mb-4">
          <label className="block text-[10px] font-semibold uppercase tracking-wider mb-1.5"
                 style={{ color: 'rgba(180,170,150,0.45)', fontFamily: 'system-ui, sans-serif' }}>
            {f.label}
          </label>
          {f.type === 'input' ? (
            <input
              type="text" value={form[f.key] || ''}
              onChange={(e) => update(f.key, e.target.value)}
              placeholder={f.placeholder} maxLength={f.maxLength}
              className="modal-input w-full text-sm"
            />
          ) : (
            <textarea
              value={form[f.key] || ''}
              onChange={(e) => update(f.key, e.target.value)}
              placeholder={f.placeholder} rows={f.rows}
              className="modal-input w-full text-sm resize-y"
            />
          )}
        </div>
      ))}

      <div className="flex justify-end mt-6">
        <button
          onClick={() => { if (form.name.trim()) onSave(form); }}
          disabled={isSaving || !form.name.trim()}
          className="ghost-btn"
        >
          {isSaving ? '召唤中...' : '召唤灵魂'}
        </button>
      </div>
    </div>
  );
}
