import { useState } from 'react';
import mascot from '../../../assets/login-mascot.png';
import ChatbotPreview from '../ChatbotPreview';
import './ChatbotLauncher.css';

export default function ChatbotLauncher({ isDbConnected }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {isOpen && (
        <aside className="dashboard-chatbot-panel" aria-label="Chatbot RPLearn">
          <button
            className="dashboard-chatbot-close"
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Tutup chatbot"
          >
            ×
          </button>
          <ChatbotPreview isDbConnected={isDbConnected} />
        </aside>
      )}
      <button
        className="dashboard-chatbot-launcher"
        type="button"
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Tutup chatbot RPLearn' : 'Buka chatbot RPLearn'}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="dashboard-chatbot-bubble" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M5 5.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 3v-3H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z" />
            <path d="M7.5 10h9m-9 4h6" />
          </svg>
        </span>
        <span className="dashboard-chatbot-launcher-label">Tanya Rani</span>
        <img src={mascot} alt="" />
      </button>
    </>
  );
}
