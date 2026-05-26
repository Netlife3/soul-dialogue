'use strict';

const Storage = (() => {
    const PREFIX = 'sd_';

    function get(key) {
        try {
            const raw = localStorage.getItem(PREFIX + key);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function set(key, value) {
        try {
            localStorage.setItem(PREFIX + key, JSON.stringify(value));
        } catch (_) { }
    }

    function remove(key) {
        try {
            localStorage.removeItem(PREFIX + key);
        } catch (_) { }
    }

    function getPersonas() {
        return get('personas') || [];
    }

    function setPersonas(personas) {
        set('personas', personas);
    }

    return { get, set, remove, getPersonas, setPersonas };
})();
