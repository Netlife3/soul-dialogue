'use strict';

const Feed = (() => {
    let _container;
    let _isPosting = false;

    function init() {
        _container = DOM.el('feed');
        DOM.el('post-input').addEventListener('input', _onInputChange);
        DOM.el('btn-post').addEventListener('click', _post);

        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                const input = DOM.el('post-input');
                if (document.activeElement === input) {
                    e.preventDefault();
                    if (!DOM.el('btn-post').disabled) DOM.el('btn-post').click();
                }
            }
        });
    }

    function _onInputChange() {
        const len = DOM.el('post-input').value.trim().length;
        DOM.el('btn-post').disabled = len === 0 || _isPosting;
    }

    async function loadPosts() {
        try {
            const res = await fetch('/api/posts');
            const data = await res.json();
            const posts = data.posts || [];

            if (posts.length === 0) {
                _renderEmpty();
                return;
            }

            _container.innerHTML = '';
            posts.forEach(post => _renderPost(post));
        } catch (e) {
            _container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">✉️</div><p>加载失败</p></div>';
        }
    }

    async function _post() {
        const content = DOM.el('post-input').value.trim();
        if (!content || _isPosting) return;

        _isPosting = true;
        DOM.el('btn-post').disabled = true;
        DOM.el('btn-post').textContent = '书写中...';
        DOM.el('post-input').value = '';

        try {
            const res = await fetch('/api/resonate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || '发布失败');
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            let postCard = null;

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
                        case 'post':
                            postCard = _createPostCard(data.post);
                            break;
                        case 'reaction':
                            if (postCard) _addReaction(postCard, data);
                            break;
                        case 'done':
                            if (postCard) _finalizePost(postCard);
                            break;
                    }
                }
            }
        } catch (e) {
            alert('发布失败: ' + e.message);
        } finally {
            _isPosting = false;
            DOM.el('btn-post').textContent = '发布动态';
            _onInputChange();
            DOM.el('post-input').focus();
        }
    }

    function _createPostCard(post) {
        DOM.el('feed').querySelector('.empty-state')?.remove();

        const date = new Date(post.timestamp).toLocaleString('zh-CN', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        const card = DOM.create('div', { className: 'post-card', id: 'post-' + post.id }, [
            DOM.create('div', { className: 'post-content', textContent: post.content }),
            DOM.create('div', { className: 'post-meta' }, [
                DOM.create('span', { className: 'post-meta-item', textContent: date }),
                DOM.create('span', { className: 'post-meta-item post-likes-count', textContent: '等待灵魂...' })
            ]),
            DOM.create('hr', { className: 'post-divider' }),
            DOM.create('div', { className: 'post-reactions' }, [
                DOM.create('div', { className: 'reaction-pending' }, [
                    DOM.create('span', { className: 'reaction-pending-dot' }),
                    DOM.create('span', { className: 'reaction-pending-dot' }),
                    DOM.create('span', { className: 'reaction-pending-dot' }),
                    DOM.create('span', { textContent: ' 灵魂们正在阅读...' })
                ])
            ])
        ]);

        _container.insertBefore(card, _container.firstChild);
        return card;
    }

    function _addReaction(card, reaction) {
        if (!reaction.resonated) return;

        const reactionsEl = card.querySelector('.post-reactions');
        const pending = reactionsEl.querySelector('.reaction-pending');
        if (pending) pending.remove();

        // Ensure likes row
        let likesEl = reactionsEl.querySelector('.post-likes');
        if (!likesEl) {
            likesEl = DOM.create('div', { className: 'post-likes' });
            reactionsEl.insertBefore(likesEl, reactionsEl.firstChild);
        }

        // Add like avatar
        const avatar = DOM.create('span', {
            className: 'like-avatar',
            title: reaction.personaName,
            textContent: reaction.personaAvatar || '✨'
        });
        likesEl.appendChild(avatar);

        // Update count
        const countEl = card.querySelector('.post-likes-count');
        const total = likesEl.querySelectorAll('.like-avatar').length;
        if (countEl) {
            countEl.innerHTML = '♥ ' + total + ' 个灵魂共鸣';
        }

        // Add comment note
        if (reaction.comment && reaction.comment.trim()) {
            let commentsEl = reactionsEl.querySelector('.post-comments');
            if (!commentsEl) {
                commentsEl = DOM.create('div', { className: 'post-comments' });
                reactionsEl.appendChild(commentsEl);
            }

            const note = DOM.create('div', { className: 'comment-item' }, [
                DOM.create('div', { className: 'comment-avatar', textContent: reaction.personaAvatar || '✨' }),
                DOM.create('div', { className: 'comment-body' }, [
                    DOM.create('div', { className: 'comment-author', textContent: reaction.personaName }),
                    DOM.create('div', { className: 'comment-text', textContent: reaction.comment })
                ])
            ]);
            commentsEl.appendChild(note);
        }
    }

    function _finalizePost(card) {
        const pending = card.querySelector('.reaction-pending');
        if (pending) pending.remove();

        const likesEl = card.querySelector('.post-likes');
        const countEl = card.querySelector('.post-likes-count');

        if (!likesEl || likesEl.querySelectorAll('.like-avatar').length === 0) {
            const reactionsEl = card.querySelector('.post-reactions');
            reactionsEl.innerHTML = '<div class="post-likes-empty">这条动态没有引起灵魂的共鸣</div>';
            if (countEl) countEl.textContent = '无人共鸣';
        }
    }

    // Render existing posts (on load)
    function _renderPost(post) {
        const date = new Date(post.timestamp).toLocaleString('zh-CN', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        const resonated = (post.reactions || []).filter(r => r.resonated);
        const withComments = resonated.filter(r => r.comment && r.comment.trim());
        const reactionsChildren = [];

        if (resonated.length > 0) {
            const likesEl = DOM.create('div', { className: 'post-likes' });
            resonated.forEach(r => {
                likesEl.appendChild(DOM.create('span', {
                    className: 'like-avatar',
                    title: r.personaName,
                    textContent: r.personaAvatar || '✨'
                }));
            });
            reactionsChildren.push(likesEl);

            if (withComments.length > 0) {
                const commentsEl = DOM.create('div', { className: 'post-comments' });
                withComments.forEach(r => {
                    commentsEl.appendChild(DOM.create('div', { className: 'comment-item' }, [
                        DOM.create('div', { className: 'comment-avatar', textContent: r.personaAvatar || '✨' }),
                        DOM.create('div', { className: 'comment-body' }, [
                            DOM.create('div', { className: 'comment-author', textContent: r.personaName }),
                            DOM.create('div', { className: 'comment-text', textContent: r.comment })
                        ])
                    ]));
                });
                reactionsChildren.push(commentsEl);
            }
        } else {
            reactionsChildren.push(DOM.create('div', {
                className: 'post-likes-empty',
                textContent: '这条动态没有引起灵魂的共鸣'
            }));
        }

        const likeText = resonated.length > 0
            ? '♥ ' + resonated.length + ' 个灵魂共鸣'
            : '无人共鸣';

        const card = DOM.create('div', { className: 'post-card', style: { animation: 'none' } }, [
            DOM.create('div', { className: 'post-content', textContent: post.content }),
            DOM.create('div', { className: 'post-meta' }, [
                DOM.create('span', { className: 'post-meta-item', textContent: date }),
                DOM.create('span', { className: 'post-meta-item post-likes-count', textContent: likeText })
            ]),
            DOM.create('hr', { className: 'post-divider' }),
            DOM.create('div', { className: 'post-reactions' }, reactionsChildren)
        ]);

        _container.appendChild(card);
    }

    function _renderEmpty() {
        _container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📖</div>
                <p>翻开这一页，写下你的第一段话</p>
                <p style="font-size:13px;margin-top:6px;opacity:0.5">灵魂们正在等待你的声音</p>
            </div>`;
    }

    return { init, loadPosts };
})();
