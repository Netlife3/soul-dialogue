'use strict';

const App = (() => {

    async function init() {
        Feed.init();
        PersonaList.init();

        await _loadPersonas();
        Feed.loadPosts();

        // Modal events
        DOM.el('btn-new-persona').addEventListener('click', () => PersonaEditor.openCreate());
        DOM.el('btn-modal-close').addEventListener('click', () => PersonaEditor.closeModal());
        DOM.el('modal-overlay').addEventListener('click', (e) => {
            if (e.target === DOM.el('modal-overlay')) PersonaEditor.closeModal();
        });

        DOM.el('btn-save-persona').addEventListener('click', () => PersonaEditor.saveManual());
        DOM.el('btn-distill').addEventListener('click', () => ChatDistill.distill());
        DOM.el('btn-save-distill').addEventListener('click', () => ChatDistill.saveDistill());
        DOM.el('btn-historical').addEventListener('click', () => HistoricalPicker.generate());
        DOM.el('btn-save-historical').addEventListener('click', () => HistoricalPicker.saveHistorical());

        // Tab switching
        DOM.el('modal-tabs').addEventListener('click', (e) => {
            if (!e.target.classList.contains('tab-btn')) return;
            const tab = e.target.dataset.tab;
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === e.target));
            document.querySelectorAll('.tab-content').forEach(tc => tc.classList.toggle('active', tc.id === 'tab-' + tab));
        });

        // Focus input
        DOM.el('post-input').focus();
    }

    async function _loadPersonas() {
        try {
            const data = await Api.fetchPersonas();
            if (data.personas && data.personas.length > 0) {
                State.setPersonas(data.personas);
                return;
            }
        } catch (e) {
            console.warn('无法从服务器加载角色:', e.message);
        }

        const cached = Storage.getPersonas();
        if (cached.length > 0) {
            State.setPersonas(cached);
        }
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => App.init());
