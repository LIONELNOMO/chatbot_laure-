import { useEffect, useState } from 'react';
import { Cpu, Trophy } from 'lucide-react';
import './Visualizer.css';

/**
 * Composant Visualizer
 * Représente visuellement l'état de la mémoire (RAM) : une "boîte" (variable)
 * avec un nom (étiquette) et une valeur qui change dynamiquement.
 */
export default function Visualizer({ visual }) {
    const { label, value, code, highlight } = visual;
    const [animateValue, setAnimateValue] = useState(false);
    const [displayValue, setDisplayValue] = useState(value);

    // Animer la transition de la valeur
    useEffect(() => {
        if (value !== displayValue) {
            setAnimateValue(true);
            const timer = setTimeout(() => {
                setDisplayValue(value);
                setAnimateValue(false);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [value, displayValue]);

    const highlightClass = highlight ? `visualizer__box--${highlight}` : '';

    return (
        <div className="visualizer">
            {/* Title */}
            <div className="visualizer__header">
                <Cpu size={16} />
                <span>Modèle Mental — RAM</span>
            </div>

            {/* La boîte / le casier */}
            <div className={`visualizer__box ${highlightClass}`}>
                {/* Étiquette (nom de la variable) */}
                <div className={`visualizer__label ${label ? 'visualizer__label--visible' : ''}`}>
                    {label}
                </div>

                {/* Valeur dans la boîte */}
                <div className={`visualizer__value ${animateValue ? 'visualizer__value--updating' : 'visualizer__value--visible'}`}>
                    {highlight === 'success' && label === '🏆' ? (
                        <Trophy size={64} className="visualizer__trophy" />
                    ) : (
                        displayValue
                    )}
                </div>

                {/* Flèche descriptive */}
                <div className="visualizer__annotations">
                    <div className="visualizer__annotation visualizer__annotation--label">
                        <span className="visualizer__arrow">←</span> étiquette (nom)
                    </div>
                    <div className="visualizer__annotation visualizer__annotation--value">
                        valeur (contenu) <span className="visualizer__arrow">→</span>
                    </div>
                </div>
            </div>

            {/* Code snippet */}
            <div className={`visualizer__code ${code ? 'visualizer__code--visible' : ''}`}>
                <span className="visualizer__code-prompt">&gt;</span> {code}
            </div>

            {/* Légende */}
            <div className="visualizer__legend">
                <div className="visualizer__legend-item">
                    <span className="visualizer__legend-dot visualizer__legend-dot--label"></span>
                    Nom = identifiant unique
                </div>
                <div className="visualizer__legend-item">
                    <span className="visualizer__legend-dot visualizer__legend-dot--value"></span>
                    Valeur = ce qu'elle contient
                </div>
            </div>
        </div>
    );
}
