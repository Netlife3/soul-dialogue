'use strict';

const DOM = (() => {

    function el(id) {
        return document.getElementById(id);
    }

    function create(tag, attrs = {}, children = []) {
        const elem = document.createElement(tag);
        for (const [key, val] of Object.entries(attrs)) {
            if (key === 'className') {
                elem.className = val;
            } else if (key === 'textContent') {
                elem.textContent = val;
            } else if (key === 'innerHTML') {
                elem.innerHTML = val;
            } else if (key.startsWith('on')) {
                elem.addEventListener(key.slice(2).toLowerCase(), val);
            } else if (key === 'style' && typeof val === 'object') {
                Object.assign(elem.style, val);
            } else {
                elem.setAttribute(key, val);
            }
        }
        for (const child of children) {
            if (typeof child === 'string') {
                elem.appendChild(document.createTextNode(child));
            } else if (child instanceof Node) {
                elem.appendChild(child);
            }
        }
        return elem;
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function show(id) {
        el(id).style.display = '';
    }

    function hide(id) {
        el(id).style.display = 'none';
    }

    function toggle(id, condition) {
        el(id).style.display = condition ? '' : 'none';
    }

    return { el, create, escapeHtml, show, hide, toggle };
})();
