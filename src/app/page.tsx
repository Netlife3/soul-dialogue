'use client';

import { useEffect, useState, useCallback } from 'react';
import { Persona } from '@/lib/types';
import { usePersonas } from '@/hooks/usePersonas';
import { usePosts } from '@/hooks/usePosts';
import { useResonate } from '@/hooks/useResonate';
import CosmicDeepField from '@/components/atmosphere/CosmicDeepField';
import SoulConstellation from '@/components/soul/SoulConstellation';
import TheEye from '@/components/composer/TheEye';
import FragmentField from '@/components/feed/FragmentField';
import PersonaModal from '@/components/modal/PersonaModal';
import ConfirmDialog from '@/components/modal/ConfirmDialog';

function generateId() {
  return crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

export default function HomePage() {
  const { personas, fetchPersonas, addPersona, updatePersona, removePersona } = usePersonas();
  const { posts, fetchPosts, addPost } = usePosts();
  const { isPosting, pendingPostId, resonate } = useResonate();

  const [content, setContent] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPersona, setEditingPersona] = useState<Persona | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Persona | null>(null);

  useEffect(() => {
    fetchPersonas();
    fetchPosts();
  }, [fetchPersonas, fetchPosts]);

  const handlePost = useCallback(async () => {
    const text = content.trim();
    if (!text || isPosting) return;
    setContent('');
    try {
      await resonate(text, (post) => addPost(post));
    } catch { /* error shown in hook */ }
  }, [content, isPosting, resonate, addPost]);

  const handleCreate = useCallback(() => {
    setEditingPersona(null);
    setModalOpen(true);
  }, []);

  const handleEdit = useCallback((persona: Persona) => {
    setEditingPersona(persona);
    setModalOpen(true);
  }, []);

  const handleSavePersona = useCallback(
    async (data: Record<string, string>, editId?: string) => {
      setIsSaving(true);
      try {
        if (editId) {
          const res = await fetch('/api/personas', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: editId, ...data }),
          });
          const json = await res.json();
          if (json.persona) updatePersona(editId, json.persona);
        } else {
          const persona: Persona = {
            id: generateId(), name: data.name || '未命名', avatar: data.avatar || '✦',
            personality: data.personality || '', speakingStyle: data.speakingStyle || '',
            background: data.background || '', values: data.values || '', quirks: data.quirks || '',
            creationMethod: 'manual', createdAt: Date.now(),
          };
          try {
            await fetch('/api/personas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(persona) });
          } catch { /* local only */ }
          addPersona(persona);
        }
        setModalOpen(false);
      } catch { alert('保存失败'); }
      finally { setIsSaving(false); }
    },
    [addPersona, updatePersona]
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    try { await fetch(`/api/personas?id=${encodeURIComponent(deleteTarget.id)}`, { method: 'DELETE' }); }
    catch { /* local only */ }
    removePersona(deleteTarget.id);
    setDeleteTarget(null);
  }, [deleteTarget, removePersona]);

  return (
    <>
      {/* 宇宙深海背景 */}
      <CosmicDeepField />

      {/* 主内容 — 正常文档流 */}
      <main className="relative z-10 px-4 pt-24 md:pt-32 pb-24">
        {/* 星座标题 */}
        <div className="text-center mb-10" style={{ animation: 'constellationGlow 8s ease-in-out infinite' }}>
          <h1 className="constellation-title text-2xl md:text-3xl font-bold italic">
            灵魂对话
          </h1>
          <p className="ghost-text text-[11px] mt-3 tracking-[0.2em]">
            一个拥有数字灵魂的意识深海
          </p>
        </div>

        {/* 灵魂星座 — 在眼上方，正常流 */}
        <SoulConstellation
          personas={personas}
          onEdit={handleEdit}
          onDelete={setDeleteTarget}
          onAdd={handleCreate}
        />

        {/* 深渊之眼 */}
        <section className="mb-20">
          <TheEye
            personas={personas}
            content={content}
            onContentChange={setContent}
            onSubmit={handlePost}
            isPosting={isPosting}
          />
        </section>

        {/* 意识碎片场 */}
        <FragmentField posts={posts} pendingPostId={pendingPostId} />
      </main>

      {/* Modal */}
      <PersonaModal
        open={modalOpen}
        persona={editingPersona}
        onClose={() => setModalOpen(false)}
        onSave={handleSavePersona}
        isSaving={isSaving}
      />

      {/* Delete confirm */}
      {deleteTarget && (
        <ConfirmDialog
          message={`确定让"${deleteTarget.name}"消散吗？TA 曾在这里留下过回响。`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}
