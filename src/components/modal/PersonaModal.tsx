'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Persona } from '@/lib/types';
import TabManual from './TabManual';
import TabDistill from './TabDistill';
import TabHistorical from './TabHistorical';

interface PersonaModalProps {
  open: boolean;
  persona?: Persona | null;
  onClose: () => void;
  onSave: (data: Record<string, string>, editId?: string) => void;
  isSaving: boolean;
}

type TabId = 'manual' | 'distill' | 'historical';

const TABS: { id: TabId; label: string }[] = [
  { id: 'manual', label: '自定义' },
  { id: 'distill', label: '聊天蒸馏' },
  { id: 'historical', label: '名号生成' },
];

export default function PersonaModal({ open, persona, onClose, onSave, isSaving }: PersonaModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>('manual');
  const isEdit = !!persona;

  const handleSave = (data: Record<string, string>) => {
    onSave(data, persona?.id);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ background: 'rgba(3,3,9,0.60)', backdropFilter: 'blur(4px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-glass rounded-lg w-[520px] max-w-[92vw] max-h-[82vh] flex flex-col overflow-hidden"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <h2 className="text-lg font-semibold italic" style={{ color: 'rgba(238,232,218,0.85)', fontFamily: "'Noto Serif SC', serif" }}>
                {isEdit ? '触碰灵魂' : '召唤新灵魂'}
              </h2>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-full
                           ghost-text hover:text-white/50 transition-colors duration-300"
              >
                ✕
              </button>
            </div>

            {/* Tabs */}
            <div className="flex" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`modal-tab flex-1 ${activeTab === t.id ? 'active' : ''}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'manual' && (
                <TabManual persona={persona} onSave={handleSave} isSaving={isSaving} />
              )}
              {activeTab === 'distill' && <TabDistill onSave={handleSave} />}
              {activeTab === 'historical' && <TabHistorical onSave={handleSave} />}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
