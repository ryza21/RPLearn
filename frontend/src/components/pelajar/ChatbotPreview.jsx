import { useEffect, useRef, useState } from 'react';
import { api } from '../../services/api';

const suggestedQuestions = [
  'Apa perbedaan Waterfall dan Agile?',
  'Apa yang dimaksud dengan use case?',
];

export default function ChatbotPreview({ isDbConnected }) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      message: 'Halo! Saya Rani, asisten belajar RPLearn. Silakan tanya seputar Rekayasa Perangkat Lunak.',
    },
  ]);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  const handleSend = async (event) => {
    event.preventDefault();
    if (!question.trim() || !isDbConnected || sending) return;

    const userText = question.trim();
    setMessages((previous) => [...previous, { sender: 'user', message: userText }]);
    setQuestion('');
    setSending(true);

    try {
      if (!sessionStorage.getItem('rplearn_token')) {
        await api.login('mahasiswa@rplearn.ac.id', 'password123');
      }

      const response = await api.sendChatMessage(userText);
      setMessages((previous) => [
        ...previous,
        { sender: 'bot', message: response.data.bot_response.message },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        { sender: 'bot', message: `Gagal mengirim pesan: ${error.message || 'Chatbot tidak dapat dihubungi.'}` },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="dashboard-chatbot-content">
      <header className="dashboard-chatbot-header">
        <span className="dashboard-chatbot-avatar" aria-hidden="true">R</span>
        <div>
          <h2>Rani <span>Asisten RPLearn</span></h2>
          <p className={isDbConnected ? 'is-online' : 'is-offline'}>
            <i />
            {isDbConnected ? 'Online · siap membantu' : 'Sedang tidak tersedia'}
          </p>
        </div>
      </header>

      {!isDbConnected && (
        <p className="dashboard-chatbot-offline" role="status">
          Chatbot belum terhubung. Silakan coba lagi nanti.
        </p>
      )}

      <div className="dashboard-chatbot-messages" aria-label="Percakapan dengan Rani" aria-live="polite">
        {messages.map((message, index) => (
          <div
            className={`dashboard-chatbot-message-row${message.sender === 'user' ? ' is-user' : ' is-bot'}`}
            key={`${message.sender}-${index}`}
          >
            {message.sender === 'bot' && (
              <span className="dashboard-chatbot-message-avatar" aria-hidden="true">R</span>
            )}
            <article className="dashboard-chatbot-message">
              <span>{message.sender === 'user' ? 'Kamu' : 'Rani'}</span>
              <p>{message.message}</p>
            </article>
          </div>
        ))}

        {messages.length === 1 && isDbConnected && (
          <div className="dashboard-chatbot-suggestions" aria-label="Contoh pertanyaan">
            <span>Coba tanyakan</span>
            {suggestedQuestions.map((suggestion) => (
              <button
                type="button"
                key={suggestion}
                onClick={() => setQuestion(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {sending && (
          <div className="dashboard-chatbot-message-row is-bot" role="status">
            <span className="dashboard-chatbot-message-avatar" aria-hidden="true">R</span>
            <div className="dashboard-chatbot-typing">
              <i /><i /><i />
              <span>Rani sedang mengetik</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="dashboard-chatbot-composer" onSubmit={handleSend}>
        <label className="dashboard-chatbot-sr-only" htmlFor="dashboard-chatbot-question">
          Tulis pertanyaan
        </label>
        <input
          id="dashboard-chatbot-question"
          type="text"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Tanyakan materi RPL..."
          disabled={!isDbConnected || sending}
        />
        <button
          type="submit"
          disabled={!isDbConnected || sending || !question.trim()}
          aria-label="Kirim pertanyaan"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m4 5 16 7-16 7 3-7-3-7Z" />
            <path d="M7 12h13" />
          </svg>
        </button>
      </form>
      <p className="dashboard-chatbot-footnote">Jawaban AI dapat keliru. Periksa kembali informasi penting.</p>
    </div>
  );
}
