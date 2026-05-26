'use client';

import { useState, useCallback } from 'react';
import { Persona } from '@/lib/types';

export function usePersonas() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPersonas = useCallback(async () => {
    try {
      const res = await fetch('/api/personas');
      const data = await res.json();
      if (data.personas) {
        setPersonas(data.personas);
      }
    } catch {
      /* keep current state */
    } finally {
      setLoading(false);
    }
  }, []);

  const addPersona = useCallback((persona: Persona) => {
    setPersonas((prev) => [...prev, persona]);
  }, []);

  const updatePersona = useCallback((id: string, updates: Partial<Persona>) => {
    setPersonas((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  }, []);

  const removePersona = useCallback((id: string) => {
    setPersonas((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return { personas, loading, fetchPersonas, addPersona, updatePersona, removePersona };
}
