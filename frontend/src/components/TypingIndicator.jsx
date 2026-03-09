import './TypingIndicator.css';

/**
 * Indicateur de frappe "..." animé pour simuler le temps de réflexion du bot.
 */
export default function TypingIndicator() {
    return (
        <div className="typing" role="status" aria-label="AlgoBot réfléchit...">
            <div className="typing__dot"></div>
            <div className="typing__dot"></div>
            <div className="typing__dot"></div>
        </div>
    );
}
