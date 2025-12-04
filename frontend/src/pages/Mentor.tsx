import { useState } from 'react';
import { sendChatMessage } from '../lib/api';

type ChatMessage = {
  role: 'user' | 'mentor';
  text: string;
  source?: 'gemini' | 'fallback';
};

const Mentor = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const question = input.trim();
    setMessages((prev) => [...prev, { role: 'user', text: question }]);
    setInput('');
    setLoading(true);
    try {
      const { reply, source } = await sendChatMessage(question, 'mentor');
      setMessages((prev) => [...prev, { role: 'mentor', text: reply, source }]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  return (
    <section className="page">
      <div className="header">
        <div>
          <h1>Mentor Jurídico</h1>
          <p className="subtitle">Pergunte e receba respostas rápidas</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="grid" style={{ gap: 10 }}>
          <div className="input">
            <label>Sua pergunta</label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ex.: Como funciona o reajuste anual de aluguel?"
            />
          </div>
          <button className="btn primary" type="submit" disabled={loading}>
            {loading ? 'Enviando...' : 'Enviar'}
          </button>
        </form>

        <div className="messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`message ${msg.role === 'user' ? 'user' : ''}`}>
              <strong>{msg.role === 'user' ? 'Você' : 'Mentor'}</strong>
              <div>{msg.text}</div>
              {msg.role === 'mentor' && (
                <div className="helper">
                  {msg.source === 'gemini'
                    ? 'Resposta gerada pela IA (Gemini).'
                    : 'Resposta genérica do sistema (sem consulta à IA).'}
                </div>
              )}
            </div>
          ))}
          {messages.length === 0 && <div className="helper">Sem mensagens ainda.</div>}
        </div>
      </div>
    </section>
  );
};

export default Mentor;
