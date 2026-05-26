'use strict';

const Journal = (() => {
    let _responsesContainer;
    let _isReflecting = false;

    function init() {
        _responsesContainer = DOM.el('responses-area');
        DOM.el('journal-input').addEventListener('input', _onInputChange);
        DOM.el('btn-reflect').addEventListener('click', _reflect);
        DOM.el('btn-journal-history').addEventListener('click', _openHistory);
        DOM.el('btn-close-history').addEventListener('click', _closeHistory);
        DOM.el('history-panel').addEventListener('click', (e) => {
            if (e.target === DOM.el('history-panel')) _closeHistory();
        });
        State.on('selectionChanged', refreshCount);
    }

    function _onInputChange() {
        const len = DOM.el('journal-input').value.trim().length;
        const count = State.getSelectedPersonaIds().length;
        const btn = DOM.el('btn-reflect');
        const countEl = DOM.el('active-personas-count');

        btn.disabled = len === 0 || count === 0;
        countEl.textContent = count > 0 ? `${count} 个灵魂待唤醒` : '0 个灵魂待唤醒';
        countEl.className = count > 0 ? 'has-selection' : '';
    }

    function refreshCount() {
        _onInputChange();
    }

    async function _reflect() {
        const content = DOM.el('journal-input').value.trim();
        const personaIds = State.getSelectedPersonaIds();
        if (!content || personaIds.length === 0 || _isReflecting) return;

        _isReflecting = true;
        DOM.el('btn-reflect').disabled = true;
        DOM.el('btn-reflect').textContent = '灵魂正在阅读...';

        // Create response group
        const group = DOM.create('div', { className: 'response-group' }, [
            DOM.create('div', { className: 'journal-entry-display', textContent: content })
        ]);
        const cardsContainer = DOM.create('div', { className: 'response-cards' });
        group.appendChild(cardsContainer);
        _responsesContainer.insertBefore(group, _responsesContainer.firstChild);

        // Create placeholder cards for each persona
        const cardMap = {};
        personaIds.forEach(pid => {
            const persona = State.getPersonas().find(p => p.id === pid);
            if (!persona) return;

            const card = DOM.create('div', {
                className: 'response-card thinking',
                id: 'card-' + pid
            }, [
                DOM.create('div', { className: 'response-card-header' }, [
                    DOM.create('div', { className: 'response-card-avatar', textContent: persona.avatar || '🤖' }),
                    DOM.create('div', { className: 'response-card-name', textContent: persona.name })
                ]),
                DOM.create('div', { className: 'response-card-body' })
            ]);
            cardsContainer.appendChild(card);
            cardMap[pid] = card;
        });

        // Clear input
        DOM.el('journal-input').value = '';

        try {
            const res = await fetch('/api/reflect', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, personaIds })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || '请求失败');
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop();

                for (const line of lines) {
                    if (!line.startsWith('data: ')) continue;
                    const data = JSON.parse(line.slice(6));

                    switch (data.type) {
                        case 'persona_start': {
                            const card = cardMap[data.personaId];
                            if (card) {
                                card.classList.remove('thinking');
                                card.classList.add('streaming');
                            }
                            break;
                        }
                        case 'chunk': {
                            const card = cardMap[data.personaId];
                            if (card) {
                                const body = card.querySelector('.response-card-body');
                                body.textContent += data.chunk;
                            }
                            break;
                        }
                        case 'persona_done': {
                            const card = cardMap[data.personaId];
                            if (card) {
                                card.classList.remove('streaming');
                            }
                            break;
                        }
                        case 'persona_error': {
                            const card = cardMap[data.personaId];
                            if (card) {
                                card.classList.remove('thinking', 'streaming');
                                card.classList.add('error');
                                card.querySelector('.response-card-body').textContent = '这个灵魂暂时沉默了...';
                            }
                            break;
                        }
                    }
                }
            }
        } catch (e) {
            // Mark all remaining cards as error
            Object.entries(cardMap).forEach(([pid, card]) => {
                if (card.classList.contains('thinking')) {
                    card.classList.remove('thinking');
                    card.classList.add('error');
                    card.querySelector('.response-card-body').textContent = '连接中断...';
                }
            });
        } finally {
            _isReflecting = false;
            DOM.el('btn-reflect').textContent = '让灵魂读我';
            _onInputChange();
        }
    }

    async function _openHistory() {
        const panel = DOM.el('history-panel');
        const list = DOM.el('history-list');
        panel.style.display = 'flex';
        list.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-muted)">加载中...</div>';

        try {
            const res = await fetch('/api/journal');
            const data = await res.json();
            const journal = data.journal || [];

            if (journal.length === 0) {
                list.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-muted)">还没有日记<br>写下你的第一段思绪吧</div>';
                return;
            }

            list.innerHTML = '';
            journal.forEach(entry => {
                const date = new Date(entry.timestamp).toLocaleString('zh-CN', {
                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                });
                const count = entry.responses ? entry.responses.length : 0;

                const item = DOM.create('div', {
                    className: 'history-entry',
                    onClick: () => _showHistoryEntry(entry)
                }, [
                    DOM.create('div', { className: 'history-entry-content', textContent: entry.content }),
                    DOM.create('div', { className: 'history-entry-meta' }, [
                        DOM.create('span', { textContent: date }),
                        DOM.create('span', { textContent: `${count} 个回响` })
                    ])
                ]);
                list.appendChild(item);
            });
        } catch (e) {
            list.innerHTML = '<div style="text-align:center;padding:20px;color:var(--danger)">加载失败</div>';
        }
    }

    function _showHistoryEntry(entry) {
        _closeHistory();

        // Render entry and responses in the main area
        const group = DOM.create('div', { className: 'response-group' }, [
            DOM.create('div', { className: 'journal-entry-display', textContent: entry.content }),
            DOM.create('div', { className: 'journal-entry-display', textContent: new Date(entry.timestamp).toLocaleString('zh-CN'), style: { borderLeftColor: 'var(--text-muted)', fontSize: '12px', padding: '8px 16px', marginBottom: '16px' } })
        ]);

        if (entry.responses && entry.responses.length > 0) {
            const cardsContainer = DOM.create('div', { className: 'response-cards' });
            entry.responses.forEach(r => {
                const card = DOM.create('div', { className: 'response-card' }, [
                    DOM.create('div', { className: 'response-card-header' }, [
                        DOM.create('div', { className: 'response-card-avatar', textContent: r.personaAvatar || '🤖' }),
                        DOM.create('div', { className: 'response-card-name', textContent: r.personaName })
                    ]),
                    DOM.create('div', { className: 'response-card-body', textContent: r.content })
                ]);
                cardsContainer.appendChild(card);
            });
            group.appendChild(cardsContainer);
        }

        _responsesContainer.insertBefore(group, _responsesContainer.firstChild);
    }

    function _closeHistory() {
        DOM.el('history-panel').style.display = 'none';
    }

    return { init, refreshCount };
})();
