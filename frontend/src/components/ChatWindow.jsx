import { useEffect, useRef } from 'react';
import Message from './Message';
import TypingIndicator from './TypingIndicator';
import ChatInput from './ChatInput';
import { Bot } from 'lucide-react';
import './ChatWindow.css';

/**
 * Composant ChatWindow
 * Zone complète de la conversation : header, liste de messages, et input.
 * Gère l'auto-scroll vers le bas et l'indicateur de frappe.
 */
export default function ChatWindow({ messages, isTyping, onSend, disabled }) {
    const messagesEndRef = useRef(null);

    // Auto-scroll fluide vers le dernier message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    return (
        <div className="chat-window">
            {/* Header */}
            <header className="chat-window__header">
                <div className="chat-window__avatar">
                    <Bot size={22} />
                </div>
                <div className="chat-window__info">
                    <h1 className="chat-window__title">AlgoBot — Mission : Variables</h1>
                    <div className="chat-window__status">
                        <span className="chat-window__status-dot"></span>
                        En ligne
                    </div>
                </div>
            </header>

            {/* Messages */}
            <div className="chat-window__messages" id="chat-messages-container">
                {messages.map((msg, i) => (
                    <Message
                        key={i}
                        text={msg.text}
                        sender={msg.sender}
                        isCorrect={msg.isCorrect}
                    />
                ))}
                {isTyping && <TypingIndicator />}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <ChatInput onSend={onSend} disabled={disabled} />
        </div>
    );
}
