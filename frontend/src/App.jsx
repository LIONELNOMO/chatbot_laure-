import { useState, useCallback } from 'react';
import ChatWindow from './components/ChatWindow';
import Visualizer from './components/Visualizer';
import { processInput, getWelcome } from './services/ChatEngine';
import './App.css';

/**
 * App — Composant racine du Chatbot Pédagogique
 * 
 * Orchestre l'état global :
 * - messages[] : historique de conversation
 * - currentStep : étape du scénario pédagogique
 * - attempts : nb de tentatives à l'étape actuelle
 * - visual : état du panneau de visualisation mémoire (RAM)
 * - isTyping : indicateur de "réflexion" du bot
 */
export default function App() {
  const welcome = getWelcome();

  const [messages, setMessages] = useState([
    { text: welcome.botMessage, sender: 'bot', isCorrect: null }
  ]);
  const [currentStep, setCurrentStep] = useState(welcome.nextStep);
  const [attempts, setAttempts] = useState(0);
  const [visual, setVisual] = useState(welcome.visual);
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = useCallback((userText) => {
    // 1. Ajouter le message de l'utilisateur
    setMessages(prev => [...prev, { text: userText, sender: 'user', isCorrect: null }]);

    // 2. Activer l'indicateur de frappe
    setIsTyping(true);

    // 3. Simuler le temps de réflexion du bot (1-2s)
    const delay = 1000 + Math.random() * 800;

    setTimeout(() => {
      // 4. Traiter la réponse via le moteur conversationnel
      const result = processInput(userText, currentStep, attempts);

      // 5. Ajouter la réponse du bot
      setMessages(prev => [
        ...prev,
        { text: result.botMessage, sender: 'bot', isCorrect: result.isCorrect }
      ]);

      // 6. Mettre à jour l'état
      setCurrentStep(result.nextStep);
      setVisual(result.visual);
      setIsTyping(false);

      if (result.resetAttempts) {
        setAttempts(0);
      } else {
        setAttempts(prev => prev + 1);
      }
    }, delay);
  }, [currentStep, attempts]);

  return (
    <div className="app">
      <div className="app__container">
        <ChatWindow
          messages={messages}
          isTyping={isTyping}
          onSend={handleSend}
          disabled={isTyping}
        />
        <Visualizer visual={visual} />
      </div>
    </div>
  );
}
