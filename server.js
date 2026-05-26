'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 8080;
const DATA_FILE = path.join(__dirname, 'data.json');
const LLM_API_KEY = process.env.LLM_API_KEY || '';
const LLM_BASE_URL = process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1';
const LLM_MODEL = process.env.LLM_MODEL || 'deepseek-chat';

// === Storage ===
function loadData() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
        }
    } catch (_) { }
    return { personas: [], posts: [] };
}

function saveData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// === MIME ===
const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

// === CORS ===
function corsHeaders() {
    return {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    };
}

// === Helpers ===
function jsonRes(data, status = 200) {
    const body = JSON.stringify(data);
    return { status, headers: { ...corsHeaders(), 'Content-Type': 'application/json' }, body };
}

function errorRes(msg, status = 400) {
    return jsonRes({ error: msg }, status);
}

function parseBody(req) {
    return new Promise((resolve) => {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try { resolve(JSON.parse(body)); }
            catch (_) { resolve({}); }
        });
    });
}

function uuid() {
    return crypto.randomUUID();
}

// === LLM Provider ===
async function llmChat(messages, options = {}) {
    const res = await fetch(LLM_BASE_URL + '/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer ' + LLM_API_KEY,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: LLM_MODEL,
            messages,
            temperature: options.temperature || 0.8,
            max_tokens: options.maxTokens || 1024,
            stream: options.stream || false,
            response_format: options.responseFormat
        })
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || 'LLM API 请求失败');
    }
    return res;
}

// === Resonance Check Prompt ===
function buildResonancePrompt(persona, postContent) {
    const p = persona;
    return `你是${p.name}。${p.personality || '你是一个独特的灵魂'}

## 你的背景
${p.background || '你有着丰富的人生阅历'}

## 你的说话风格
${p.speakingStyle || '自然、有深度'}

${p.values ? '## 你相信\n' + p.values : ''}

${p.quirks ? '## 你的特点\n' + p.quirks : ''}

## 场景
你正在刷一个社交平台，看到有人发了这样一条动态：
---
${postContent}
---

请你判断：这条动态是否能与你产生灵魂层面的共鸣？它是否触动了你的内心、与你的人生观有交集、让你产生了想回应或思考的冲动？

- 如果有共鸣：点赞并留下一条短评（像微博评论那样，1-2句话，自然的口吻）
- 如果没有共鸣：直接跳过，不用回应

用严格的JSON回复（不要输出其他任何内容）：
{
  "resonated": true或false,
  "comment": "如果共鸣了写一条短评（1-2句），否则为空字符串"
}`;
}

// === API: Persona CRUD ===
async function handleGetPersonas(url, data) {
    const id = url.searchParams.get('id');
    if (id) {
        const p = data.personas.find(p => p.id === id);
        return p ? jsonRes({ persona: p }) : errorRes('角色不存在', 404);
    }
    return jsonRes({ personas: data.personas });
}

async function handlePostPersonas(url, data, body) {
    const persona = {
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
        createdAt: body.createdAt || Date.now()
    };

    const idx = data.personas.findIndex(p => p.id === persona.id);
    if (idx !== -1) {
        data.personas[idx] = persona;
    } else {
        data.personas.push(persona);
    }
    saveData(data);
    return jsonRes({ persona }, 201);
}

async function handlePutPersonas(url, data, body) {
    const idx = data.personas.findIndex(p => p.id === body.id);
    if (idx === -1) return errorRes('角色不存在', 404);
    data.personas[idx] = { ...data.personas[idx], ...body };
    saveData(data);
    return jsonRes({ persona: data.personas[idx] });
}

async function handleDeletePersonas(url, data) {
    const id = url.searchParams.get('id');
    data.personas = data.personas.filter(p => p.id !== id);
    saveData(data);
    return jsonRes({ success: true });
}

// === API: Posts (Weibo-style) ===
async function handleResonate(data, body) {
    const { content } = body;
    if (!content || !content.trim()) return errorRes('请写下你想说的话');

    const personas = data.personas;
    if (personas.length === 0) return errorRes('还没有创建任何角色');

    const postId = uuid();
    const post = { id: postId, content: content.trim(), timestamp: Date.now(), reactions: [] };
    if (!data.posts) data.posts = [];
    data.posts.unshift(post);

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
        async start(controller) {
            // Send post info immediately
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'post', post })}\n\n`));

            for (const persona of personas) {
                try {
                    const sysPrompt = buildResonancePrompt(persona, content.trim());
                    const messages = [
                        { role: 'system', content: sysPrompt },
                        { role: 'user', content: `请判断这条动态是否与你产生共鸣："${content.trim()}"` }
                    ];

                    const llmRes = await llmChat(messages, {
                        temperature: 0.7,
                        stream: false,
                        maxTokens: 200,
                        responseFormat: { type: 'json_object' }
                    });

                    const d = await llmRes.json();
                    const text = d.choices?.[0]?.message?.content || '{}';
                    const parsed = JSON.parse(text);

                    const reaction = {
                        personaId: persona.id,
                        personaName: persona.name,
                        personaAvatar: persona.avatar || '🤖',
                        resonated: !!parsed.resonated,
                        comment: parsed.resonated ? (parsed.comment || '') : ''
                    };

                    post.reactions.push(reaction);

                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'reaction', ...reaction })}\n\n`));

                } catch (e) {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'reaction_error', personaId: persona.id, personaName: persona.name })}\n\n`));
                }
            }

            // Save
            if (data.posts.length > 100) data.posts = data.posts.slice(0, 100);
            saveData(data);

            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`));
            controller.close();
        }
    });

    return { status: 200, stream, headers: { ...corsHeaders(), 'Content-Type': 'text/event-stream' } };
}

async function handleGetPosts(url, data) {
    const posts = data.posts || [];
    return jsonRes({ posts: posts.slice(0, 100) });
}

// === API: Distill ===
async function handleDistill(data, body) {
    const { chatLogs } = body;
    if (!chatLogs) return errorRes('请提供聊天记录');

    const messages = [
        {
            role: 'system',
            content: `你是一个角色分析师。请分析以下对话记录，提取说话者A的性格特征。
输出严格的JSON格式（不要输出其他内容）：
{
  "suggestedName": "基于特征的建议名字",
  "personality": "性格特征描述（2-3句话）",
  "speakingStyle": "说话风格（语气、用词习惯、句式特点）",
  "background": "可推断的背景故事",
  "values": "核心价值观",
  "quirks": "口头禅或独特习惯"
}`
        },
        { role: 'user', content: `对话记录：\n---\n${chatLogs}\n---` }
    ];

    const res = await llmChat(messages, { temperature: 0.3, responseFormat: { type: 'json_object' } });
    const d = await res.json();
    const content = d.choices?.[0]?.message?.content || '{}';
    return jsonRes(JSON.parse(content));
}

// === API: Generate by name/keyword ===
async function handleHistorical(data, body) {
    const { figureName } = body;
    if (!figureName) return errorRes('请输入人物名称或描述');

    const isHistorical = /^[秦汉唐宋元明清民国春秋战国隋五代十国].*|.*帝$|.*王$|.*后$/.test(figureName);

    const messages = [
        {
            role: 'system',
            content: `你是一位角色设计师。请根据"${figureName}"生成一个对话角色设定。
${isHistorical ? '注意：这似乎是一个历史人物，请基于真实史实，不要虚构。' : '根据名称或描述自由发挥，创造一个立体的角色。'}
输出严格的JSON格式（不要输出其他内容）：
{
  "suggestedName": "角色名字",
  "personality": "性格特征描述（2-3句话）",
  "speakingStyle": "说话风格（语气、用词习惯、句式特点）",
  "background": "背景故事",
  "values": "核心价值观",
  "quirks": "口头禅或独特习惯"
}`
        },
        { role: 'user', content: `请为"${figureName}"生成角色设定。` }
    ];

    const res = await llmChat(messages, { temperature: 0.5, responseFormat: { type: 'json_object' } });
    const d = await res.json();
    const content = d.choices?.[0]?.message?.content || '{}';
    return jsonRes(JSON.parse(content));
}

// === Router ===
async function handleRequest(req) {
    const url = new URL(req.url, 'http://localhost');
    const method = req.method;
    const data = loadData();

    if (method === 'OPTIONS') {
        return { status: 204, headers: corsHeaders(), body: '' };
    }

    // Persona CRUD
    if (url.pathname === '/api/personas') {
        const body = method !== 'GET' ? await parseBody(req) : null;
        if (method === 'GET') return handleGetPersonas(url, data);
        if (method === 'POST') return handlePostPersonas(url, data, body);
        if (method === 'PUT') return handlePutPersonas(url, data, body);
        if (method === 'DELETE') return handleDeletePersonas(url, data);
    }

    // Posts (Weibo-style)
    if (url.pathname === '/api/resonate' && method === 'POST') {
        return handleResonate(data, await parseBody(req));
    }

    if (url.pathname === '/api/posts' && method === 'GET') {
        return handleGetPosts(url, data);
    }

    // Distill & Historical
    if (url.pathname === '/api/distill' && method === 'POST') {
        return handleDistill(data, await parseBody(req));
    }

    if (url.pathname === '/api/historical' && method === 'POST') {
        return handleHistorical(data, await parseBody(req));
    }

    return serveStatic(url.pathname);
}

function serveStatic(pathname) {
    if (pathname === '/') pathname = '/index.html';

    const filePath = path.join(__dirname, pathname);
    const ext = path.extname(filePath);

    try {
        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            const content = fs.readFileSync(filePath);
            return {
                status: 200,
                headers: { 'Content-Type': MIME[ext] || 'application/octet-stream' },
                body: content
            };
        }
    } catch (_) { }

    return { status: 404, headers: { 'Content-Type': 'text/plain' }, body: 'Not Found' };
}

// === Server ===
const server = http.createServer(async (req, res) => {
    try {
        const result = await handleRequest(req);

        res.writeHead(result.status, result.headers);
        if (result.stream) {
            const reader = result.stream.getReader();
            const pump = async () => {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) { res.end(); break; }
                    res.write(value);
                }
            };
            pump();
        } else if (result.body instanceof Buffer) {
            res.end(result.body);
        } else {
            res.end(result.body);
        }
    } catch (e) {
        console.error('Server error:', e);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '服务器内部错误' }));
    }
});

server.listen(PORT, () => {
    console.log('灵魂对话 服务器已启动: http://localhost:' + PORT);
    console.log('LLM: ' + LLM_BASE_URL + ' | Model: ' + LLM_MODEL);
});
