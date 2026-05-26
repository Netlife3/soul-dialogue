'use strict';

const PersonaEditor = (() => {
    let _currentEditId = null;

    function openCreate() {
        _currentEditId = null;
        DOM.el('modal-title').textContent = '创造新灵魂';
        _clearManualForm();
        _resetTabs('manual');
        DOM.el('modal-overlay').style.display = 'flex';
    }

    function openEdit(persona) {
        _currentEditId = persona.id;
        DOM.el('modal-title').textContent = '编辑灵魂';
        _resetTabs('manual');
        _fillManualForm(persona);
        DOM.el('modal-overlay').style.display = 'flex';
    }

    function _clearManualForm() {
        ['persona-name', 'persona-avatar', 'persona-personality', 'persona-speaking', 'persona-background', 'persona-values', 'persona-quirks'].forEach(id => { DOM.el(id).value = ''; });
    }

    function _fillManualForm(p) {
        DOM.el('persona-name').value = p.name || '';
        DOM.el('persona-avatar').value = p.avatar || '';
        DOM.el('persona-personality').value = p.personality || '';
        DOM.el('persona-speaking').value = p.speakingStyle || '';
        DOM.el('persona-background').value = p.background || '';
        DOM.el('persona-values').value = p.values || '';
        DOM.el('persona-quirks').value = p.quirks || '';
    }

    function _resetTabs(activeTab) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === activeTab);
        });
        document.querySelectorAll('.tab-content').forEach(tc => {
            tc.classList.toggle('active', tc.id === 'tab-' + activeTab);
        });
    }

    function _getManualData() {
        return {
            name: DOM.el('persona-name').value.trim(),
            avatar: DOM.el('persona-avatar').value.trim() || '🤖',
            personality: DOM.el('persona-personality').value.trim(),
            speakingStyle: DOM.el('persona-speaking').value.trim(),
            background: DOM.el('persona-background').value.trim(),
            values: DOM.el('persona-values').value.trim(),
            quirks: DOM.el('persona-quirks').value.trim(),
            creationMethod: 'manual'
        };
    }

    function _generateId() {
        return crypto.randomUUID ? crypto.randomUUID() :
            'xxxx-xxxx-xxxx-xxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
    }

    async function saveManual() {
        const data = _getManualData();
        if (!data.name) { alert('请输入角色名称'); return; }

        const btn = DOM.el('btn-save-persona');
        btn.disabled = true; btn.textContent = '保存中...';

        try {
            if (_currentEditId) {
                await Api.updatePersona(_currentEditId, data);
                State.updatePersona(_currentEditId, data);
            } else {
                const persona = { id: _generateId(), createdAt: Date.now(), ...data };
                await Api.createPersona(persona);
                State.addPersona(persona);
            }
            closeModal();
        } catch (e) {
            // Save locally if API fails
            if (_currentEditId) {
                State.updatePersona(_currentEditId, data);
            } else {
                const persona = { id: _generateId(), createdAt: Date.now(), ...data };
                State.addPersona(persona);
            }
            closeModal();
        } finally {
            btn.disabled = false; btn.textContent = '保存角色';
        }
    }

    function closeModal() {
        DOM.el('modal-overlay').style.display = 'none';
        DOM.el('distill-result').style.display = 'none';
        DOM.el('historical-result').style.display = 'none';
    }

    return { openCreate, openEdit, saveManual, closeModal, _getManualData, _generateId };
})();
