import { Bot, User } from 'lucide-react';
import './Message.css';

/**
 * Composant Message
 * Affiche un message individuel dans le chat (bot ou utilisateur).
 * Supporte le Markdown simplifié (gras, code inline).
 */
export default function Message({ text, sender, isCorrect }) {
    const isBot = sender === 'bot';

    // Transformation Markdown simplifiée
    function renderMarkdown(md) {
        let html = md
            // Gras : **texte**
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            // Italique : _texte_
            .replace(/(?<!\w)_(.*?)_(?!\w)/g, '<em>$1</em>')
            // Code inline : `code`
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            // Retours à la ligne
            .replace(/\n/g, '<br/>');
        return html;
    }

    return (
        <div className={`message message--${sender} ${isCorrect === false ? 'message--error' : ''}`}>
            {isBot && (
                <div className="message__avatar">
                    <Bot size={18} />
                </div>
            )}
            <div className="message__bubble">
                <div
                    className="message__text"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }}
                />
            </div>
            {!isBot && (
                <div className="message__avatar message__avatar--user">
                    <User size={18} />
                </div>
            )}
        </div>
    );
}
