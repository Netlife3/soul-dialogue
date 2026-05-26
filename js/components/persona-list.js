'use strict';

const PersonaList = (() => {
    let _container;

    function init() {
        _container = DOM.el('persona-list');
        State.on('personasChanged', render);
        render(State.getPersonas());
    }

    function render(personas) {
        _container.innerHTML = '';

        if (!personas || personas.length === 0) {
            _container.innerHTML = '<div class="empty-state" style="text-align:center;padding:30px 16px;color:var(--text-muted);font-size:13px">还没有灵魂<br>点击 + 创造第一个</div>';
            return;
        }

        personas.forEach(persona => {
            const card = DOM.create('div', {
                className: 'persona-card'
            }, [
                DOM.create('div', { className: 'persona-avatar', textContent: persona.avatar || '🤖' }),
                DOM.create('div', { className: 'persona-info' }, [
                    DOM.create('div', { className: 'persona-name', textContent: persona.name }),
                    DOM.create('div', { className: 'persona-method', textContent: _methodLabel(persona.creationMethod) })
                ]),
                DOM.create('div', { className: 'persona-actions' }, [
                    DOM.create('button', {
                        className: 'btn-icon-sm', textContent: '✎', title: '编辑',
                        onClick: (e) => { e.stopPropagation(); PersonaEditor.openEdit(persona); }
                    }),
                    DOM.create('button', {
                        className: 'btn-icon-sm danger', textContent: '✕', title: '删除',
                        onClick: (e) => { e.stopPropagation(); _confirmDelete(persona); }
                    })
                ])
            ]);

            _container.appendChild(card);
        });
    }

    function _methodLabel(method) {
        const labels = { manual: '自定义', distill: '聊天蒸馏', historical: '历史人物' };
        return labels[method] || '自定义';
    }

    function _confirmDelete(persona) {
        const overlay = DOM.el('confirm-overlay');
        DOM.el('confirm-message').textContent = '确定删除角色 "' + persona.name + '" 吗？TA 过去的回应也会消失。';
        overlay.style.display = 'flex';

        const okBtn = DOM.el('btn-confirm-ok');
        const cancelBtn = DOM.el('btn-confirm-cancel');
        const closeOverlay = () => { overlay.style.display = 'none'; };

        const cleanup = () => {
            okBtn.removeEventListener('click', onOk);
            cancelBtn.removeEventListener('click', onCancel);
        };

        function onOk() {
            cleanup(); closeOverlay();
            Api.deletePersona(persona.id).catch(() => {});
            State.removePersona(persona.id);
        }

        function onCancel() {
            cleanup(); closeOverlay();
        }

        okBtn.addEventListener('click', onOk);
        cancelBtn.addEventListener('click', onCancel);
    }

    return { init, render };
})();
