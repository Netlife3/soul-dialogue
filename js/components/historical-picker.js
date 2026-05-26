'use strict';

const HistoricalPicker = (() => {

    async function generate() {
        const figureName = DOM.el('historical-name-input').value.trim();
        if (!figureName) {
            alert('请输入历史人物名字');
            return;
        }

        const btn = DOM.el('btn-historical');
        btn.disabled = true;
        btn.textContent = '生成中...';

        try {
            const result = await Api.generateHistorical(figureName);
            _showResult(result);
        } catch (e) {
            alert('生成失败: ' + e.message);
        } finally {
            btn.disabled = false;
            btn.textContent = '生成角色';
        }
    }

    function _showResult(data) {
        DOM.el('historical-result').style.display = '';
        DOM.el('historical-name').value = data.suggestedName || '';
        DOM.el('historical-personality').value = data.personality || '';
        DOM.el('historical-speaking').value = data.speakingStyle || '';
        DOM.el('historical-background').value = data.background || '';
        DOM.el('historical-values').value = data.values || '';
        DOM.el('historical-quirks').value = data.quirks || '';
    }

    async function saveHistorical() {
        const persona = {
            id: PersonaEditor._generateId(),
            name: DOM.el('historical-name').value.trim() || '未命名角色',
            avatar: '🏛️',
            personality: DOM.el('historical-personality').value.trim(),
            speakingStyle: DOM.el('historical-speaking').value.trim(),
            background: DOM.el('historical-background').value.trim(),
            values: DOM.el('historical-values').value.trim(),
            quirks: DOM.el('historical-quirks').value.trim(),
            creationMethod: 'historical',
            historicalFigureName: DOM.el('historical-name-input').value.trim(),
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

    return { generate, saveHistorical };
})();
