'use strict';

const ChatWindow = (() => {
    let _container, _messagesContainer;

    function init() {
        _container = DOM.el('chat-window');
        _messagesContainer = DOM.el('chat-messages');
    }

    function show() {
        _container.style.display = '';
        _messagesContainer.innerHTML = '';
    }

    function appendMessage(msg, animate = true) {
        const msgDiv = DOM.create('div', {
            className: 'chat-msg ' + msg.role,
            style: animate ? {} : { animation: 'none' }
        }, [
            DOM.create('div', { className: 'msg-avatar', textContent: msg.role === 'user' ? '我' : (msg.avatar || '🤖') }),
            DOM.create('div', { className: 'msg-content', textContent: msg.content })
        ]);

        _messagesContainer.appendChild(msgDiv);
        scrollToBottom(true);
    }

    function appendStreamingChunk(content) {
        // Find or create the streaming message
        let streamMsg = _messagesContainer.querySelector('.msg-streaming');
        if (!streamMsg) {
            streamMsg = DOM.create('div', { className: 'chat-msg assistant msg-streaming' }, [
                DOM.create('div', { className: 'msg-avatar', textContent: State.getCurrentPersona()?.avatar || '🤖' }),
                DOM.create('div', { className: 'msg-content' })
            ]);
            _messagesContainer.appendChild(streamMsg);
        }
        const contentDiv = streamMsg.querySelector('.msg-content');
        contentDiv.textContent += content;
        scrollToBottom(true);
    }

    function finalizeStreaming() {
        const streamMsg = _messagesContainer.querySelector('.msg-streaming');
        if (streamMsg) {
            streamMsg.classList.remove('msg-streaming');
        }
    }

    function showTyping() {
        const typing = DOM.el('chat-typing');
        if (typing) typing.style.display = 'flex';
        scrollToBottom(true);
    }

    function hideTyping() {
        const typing = DOM.el('chat-typing');
        if (typing) typing.style.display = 'none';
    }

    function loadMessages(messages) {
        _messagesContainer.innerHTML = '';
        if (!messages || messages.length === 0) return;
        const persona = State.getCurrentPersona();
        messages.forEach(msg => {
            appendMessage({
                role: msg.role,
                content: msg.content,
                avatar: msg.role === 'assistant' ? (persona?.avatar || '🤖') : '我'
            }, false);
        });
    }

    function scrollToBottom(smooth) {
        const win = DOM.el('chat-window');
        if (win) {
            win.scrollTo({
                top: win.scrollHeight,
                behavior: smooth ? 'smooth' : 'instant'
            });
        }
    }

    function showError(errorMsg) {
        const errDiv = DOM.create('div', {
            className: 'error-msg',
            textContent: '错误: ' + errorMsg
        });
        _messagesContainer.appendChild(errDiv);
        scrollToBottom(true);
    }

    return { init, show, appendMessage, appendStreamingChunk, finalizeStreaming, showTyping, hideTyping, loadMessages, showError };
})();
