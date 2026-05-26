'use strict';

const ChatInput = (() => {
    let _input, _btnSend, _onSendCallback;

    function init() {
        _input = DOM.el('chat-input');
        _btnSend = DOM.el('btn-send');

        _input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                _send();
            }
        });

        _input.addEventListener('input', () => {
            _input.style.height = 'auto';
            _input.style.height = Math.min(_input.scrollHeight, 120) + 'px';
        });

        _btnSend.addEventListener('click', _send);
    }

    function show() {
        DOM.el('chat-input-area').style.display = '';
    }

    function hide() {
        DOM.el('chat-input-area').style.display = 'none';
    }

    function onSend(callback) {
        _onSendCallback = callback;
    }

    function setEnabled(enabled) {
        _input.disabled = !enabled;
        _btnSend.disabled = !enabled;
        if (enabled) {
            _input.focus();
        }
    }

    function _send() {
        const content = _input.value.trim();
        if (!content) return;
        _input.value = '';
        _input.style.height = 'auto';
        if (_onSendCallback) _onSendCallback(content);
    }

    function clear() {
        _input.value = '';
        _input.style.height = 'auto';
    }

    return { init, show, hide, onSend, setEnabled, clear };
})();
