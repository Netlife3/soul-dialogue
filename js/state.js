'use strict';

const State = (() => {
    let _personas = Storage.getPersonas();
    const _listeners = {};

    function getPersonas() {
        return _personas;
    }

    function setPersonas(personas) {
        _personas = personas;
        Storage.setPersonas(personas);
        _notify('personasChanged', personas);
    }

    function addPersona(persona) {
        _personas.push(persona);
        Storage.setPersonas(_personas);
        _notify('personasChanged', _personas);
    }

    function updatePersona(id, updates) {
        const idx = _personas.findIndex(p => p.id === id);
        if (idx !== -1) {
            _personas[idx] = { ..._personas[idx], ...updates };
            Storage.setPersonas(_personas);
            _notify('personasChanged', _personas);
        }
    }

    function removePersona(id) {
        _personas = _personas.filter(p => p.id !== id);
        Storage.setPersonas(_personas);
        _notify('personasChanged', _personas);
    }

    function on(event, callback) {
        if (!_listeners[event]) _listeners[event] = [];
        _listeners[event].push(callback);
    }

    function _notify(event, data) {
        (_listeners[event] || []).forEach(fn => {
            try { fn(data); } catch (e) { console.error('State listener error:', e); }
        });
    }

    return { getPersonas, setPersonas, addPersona, updatePersona, removePersona, on };
})();
