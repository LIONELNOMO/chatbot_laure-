import { useState } from 'react';
import { Send } from 'lucide-react';
import './ChatInput.css';

/**
 * Composant ChatInput
 * Zone de saisie avec bouton d'envoi. Supporte l'envoi au clavier (Enter).
 */
export default function ChatInput({ onSend, disabled }) {
    const [value, setValue] = useState('');

    const handleSubmit = () => {
        const trimmed = value.trim();
        if (!trimmed || disabled) return;
        onSend(trimmed);
        setValue('');
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <div className="chat-input">
            <input
                type="text"
                className="chat-input__field"
                placeholder={disabled ? 'AlgoBot réfléchit...' : 'Écris ta réponse ici...'}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                autoFocus
                id="chat-user-input"
                aria-label="Champ de réponse"
            />
            <button
                className="chat-input__btn"
                onClick={handleSubmit}
                disabled={disabled || !value.trim()}
                aria-label="Envoyer"
                id="chat-send-btn"
            >
                <Send size={18} />
            </button>
        </div>
    );
}
