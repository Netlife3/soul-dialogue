import { NextRequest, NextResponse } from 'next/server';
import { loadData, saveData } from '@/lib/data';
import { Persona } from '@/lib/types';
import crypto from 'crypto';

function uuid() {
  return crypto.randomUUID();
}

export async function GET(req: NextRequest) {
  const data = loadData();
  const id = req.nextUrl.searchParams.get('id');
  if (id) {
    const p = data.personas.find(p => p.id === id);
    if (!p) return NextResponse.json({ error: '角色不存在' }, { status: 404 });
    return NextResponse.json({ persona: p });
  }
  return NextResponse.json({ personas: data.personas });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const data = loadData();

  const persona: Persona = {
    id: body.id || uuid(),
    name: body.name || '未命名',
    avatar: body.avatar || '🤖',
    personality: body.personality || '',
    speakingStyle: body.speakingStyle || '',
    background: body.background || '',
    values: body.values || '',
    quirks: body.quirks || '',
    creationMethod: body.creationMethod || 'manual',
    distillationSource: body.distillationSource || null,
    historicalFigureName: body.historicalFigureName || null,
    customInstructions: body.customInstructions || null,
    createdAt: body.createdAt || Date.now(),
  };

  const idx = data.personas.findIndex(p => p.id === persona.id);
  if (idx !== -1) {
    data.personas[idx] = persona;
  } else {
    data.personas.push(persona);
  }
  saveData(data);
  return NextResponse.json({ persona }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const data = loadData();
  const idx = data.personas.findIndex(p => p.id === body.id);
  if (idx === -1) return NextResponse.json({ error: '角色不存在' }, { status: 404 });
  data.personas[idx] = { ...data.personas[idx], ...body };
  saveData(data);
  return NextResponse.json({ persona: data.personas[idx] });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  const data = loadData();
  data.personas = data.personas.filter(p => p.id !== id);
  saveData(data);
  return NextResponse.json({ success: true });
}
