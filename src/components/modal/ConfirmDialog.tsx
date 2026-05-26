'use client';

import { motion } from 'framer-motion';

interface ConfirmDialogProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({ message, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center"
      style={{ background: 'rgba(3,3,9,0.60)', backdropFilter: 'blur(4px)' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onCancel}
    >
      <motion.div
        className="modal-glass rounded-lg max-w-[340px] w-[90%] p-8"
        initial={{ scale: 0.94, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.94, y: 8 }}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        <p className="text-base leading-relaxed mb-8 italic"
           style={{ color: 'rgba(238,232,218,0.80)', fontFamily: "'Noto Serif SC', serif" }}>
          {message}
        </p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="ghost-btn">取消</button>
          <button onClick={onConfirm} className="ghost-btn" style={{ color: 'rgba(210,120,100,0.40)' }}>
            确认
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
