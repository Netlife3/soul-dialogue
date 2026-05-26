'use strict';

const Api = (() => {
    const BASE = '/api';

    async function _fetch(method, path, body = null) {
        const opts = { method, headers: { 'Content-Type': 'application/json' } };
        if (body) opts.body = JSON.stringify(body);

        const res = await fetch(BASE + path, opts);
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(data.error || '请求失败');
        }
        return data;
    }

    // Personas
    function fetchPersonas() {
        return _fetch('GET', '/personas');
    }

    function createPersona(persona) {
        return _fetch('POST', '/personas', persona);
    }

    function updatePersona(id, updates) {
        return _fetch('PUT', '/personas', { id, ...updates });
    }

    function deletePersona(id) {
        return _fetch('DELETE', '/personas?id=' + encodeURIComponent(id));
    }

    // Distill & Historical
    function distillPersona(chatLogs) {
        return _fetch('POST', '/distill', { chatLogs });
    }

    function generateHistorical(figureName) {
        return _fetch('POST', '/historical', { figureName });
    }

    return { fetchPersonas, createPersona, updatePersona, deletePersona, distillPersona, generateHistorical };
})();
