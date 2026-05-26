'use strict';

const ChatDistill = (() => {

    async function distill() {
        const input = DOM.el('distill-input').value.trim();
        if (!input) {
            alert('请粘贴聊天记录');
            return;
        }

        const btn = DOM.el('btn-distill');
        btn.disabled = true;
        btn.textContent = '分析中...';

        try {
            const result = await Api.distillPersona(input);
            _showResult(result);
        } catch (e) {
            alert('分析失败: ' + e.message);
        } finally {
            btn.disabled = false;
            btn.textContent = '分析提取';
        }
    }

    function _showResult(data) {
        DOM.el('distill-result').style.display = '';
        DOM.el('distill-name').value = data.suggestedName || '';
        DOM.el('distill-personality').value = data.personality || '';
        DOM.el('distill-speaking').value = data.speakingStyle || '';
        DOM.el('distill-background').value = data.background || '';
        DOM.el('distill-values').value = data.values || '';
        DOM.el('distill-quirks').value = data.quirks || '';
    }

    async function saveDistill() {
        const persona = {
            id: PersonaEditor._generateId(),
            name: DOM.el('distill-name').value.trim() || '未命名角色',
            avatar: '💬',
            personality: DOM.el('distill-personality').value.trim(),
            speakingStyle: DOM.el('distill-speaking').value.trim(),
            background: DOM.el('distill-background').value.trim(),
            values: DOM.el('distill-values').value.trim(),
            quirks: DOM.el('distill-quirks').value.trim(),
            creationMethod: 'distill',
            distillationSource: DOM.el('distill-input').value.trim(),
            createdAt: Date.now()
        };

        if (!persona.personality) {
            alert('请至少填写性格特征');
            return;
        }

        try { await Api.createPersona(persona); } catch (_) { }
        State.addPersona(persona);
        PersonaEditor.closeModal();
    }

    return { distill, saveDistill };
})();
