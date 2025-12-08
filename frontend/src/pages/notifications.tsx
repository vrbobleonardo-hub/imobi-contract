import { useEffect, useState } from 'react';
import {
  Notification,
  createNotification,
  generateNotificationDraft,
  getNotifications,
} from '../lib/api';
import EmptyState from '../components/EmptyState';
import InlineAlert from '../components/InlineAlert';

const statusOptions = [
  { value: 'todos', label: 'Todos os Status' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'enviado', label: 'Enviado' },
  { value: 'arquivado', label: 'Arquivado' },
];

const typeOptions = [
  { value: 'todos', label: 'Todos os Tipos' },
  { value: 'cobrança', label: 'Cobrança' },
  { value: 'reajuste', label: 'Reajuste' },
  { value: 'vistoria', label: 'Aviso de Vistoria' },
];

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('todos');
  const [tipo, setTipo] = useState('todos');
  const [iaOpen, setIaOpen] = useState(false);
  const [iaDescription, setIaDescription] = useState('');
  const [iaDraft, setIaDraft] = useState('');
  const [iaLoading, setIaLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    destinatario: '',
    assunto: '',
    tipo: 'cobrança',
    status: 'pendente',
  });

  const loadNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getNotifications({
        q: search || undefined,
        status,
        tipo,
      });
      setNotifications(data);
    } catch (err) {
      setError('Não conseguimos carregar as notificações. Verifique sua conexão e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    if (!form.destinatario || !form.assunto || !form.tipo) {
      setError('Preencha destinatário, assunto e tipo da notificação.');
      return;
    }
    setLoading(true);
    try {
      const created = await createNotification(form);
      setNotifications((prev) => [...prev, created]);
      setForm({ destinatario: '', assunto: '', tipo: 'cobrança', status: 'pendente' });
      setSuccess('Notificação salva com sucesso.');
    } catch (err) {
      setError('Não foi possível salvar a notificação agora. Tente novamente em instantes.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateIa = async () => {
    if (!iaDescription.trim()) return;
    setIaLoading(true);
    try {
      const draft = await generateNotificationDraft(iaDescription.trim());
      setIaDraft(draft);
      if (!form.assunto) setForm((prev) => ({ ...prev, assunto: draft.slice(0, 50) }));
    } catch (err) {
      console.error(err);
    } finally {
      setIaLoading(false);
    }
  };

  return (
    <section className="page">
      <div className="header">
        <div>
          <h1>Notificações</h1>
          <p className="subtitle">Gere e acompanhe notificações de cobrança, reajuste ou vistoria.</p>
        </div>
        <div className="actions">
          <span className="badge">{notifications.length} cadastradas</span>
          <button className="btn primary" onClick={() => setIaOpen(true)}>
            + Nova
          </button>
        </div>
      </div>

      <div className="card">
        {error && <InlineAlert type="error" message={error} />}
        {success && <InlineAlert type="success" message={success} />}
        <div className="input-row">
          <div className="input">
            <label>Buscar por destinatário…</label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ex.: João da Silva"
            />
          </div>
          <div className="input">
            <label>Tipo</label>
            <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
              {typeOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="input">
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {statusOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="input" style={{ alignSelf: 'flex-end' }}>
            <button className="btn ghost" onClick={loadNotifications} disabled={loading}>
              Filtrar
            </button>
          </div>
        </div>
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          title="Nenhuma notificação cadastrada"
          description="Gere a primeira notificação para acompanhar cobranças, reajustes ou vistorias."
          actionLabel="Gerar com IA"
          onAction={() => setIaOpen(true)}
          icon="📬"
        />
      ) : (
        <div className="card">
          <div className="list-header">
            <div>Destinatário</div>
            <div>Assunto</div>
            <div>Status</div>
            <div>Data</div>
          </div>
          <div className="list">
            {notifications.map((n) => (
              <div key={n.id} className="list-row">
                <div>{n.destinatario}</div>
                <div style={{ color: '#475569' }}>{n.assunto}</div>
                <div>
                  <span className="pill amber">{n.status}</span>
                </div>
                <div>{new Date(n.data).toLocaleDateString()}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {iaOpen && (
        <div className="card">
          <div className="header">
            <div>
              <p className="section-title">Gerar com IA</p>
              <p className="section-subtitle">
                Descreva a notificação e gere um texto base.
              </p>
            </div>
            <button className="btn ghost" onClick={() => setIaOpen(false)}>
              Fechar
            </button>
          </div>

          <div className="input">
            <label>Descrição livre</label>
            <textarea
              value={iaDescription}
              onChange={(e) => setIaDescription(e.target.value)}
              placeholder="Ex.: Cobrança de aluguel em atraso para o inquilino João..."
            />
            <div className="actions">
              <button className="btn primary" onClick={handleGenerateIa} disabled={iaLoading}>
                {iaLoading ? 'Gerando...' : 'Gerar com IA'}
              </button>
            </div>
          </div>

          {iaDraft && (
            <div className="card" style={{ background: '#f9fafb', borderStyle: 'dashed' }}>
              <p className="section-title">Rascunho sugerido</p>
              <p className="card-muted">{iaDraft}</p>
            </div>
          )}

          <form onSubmit={handleCreate} className="grid" style={{ gap: 10 }}>
            <div className="input-row">
              <div className="input">
                <label>Destinatário</label>
                <input
                  value={form.destinatario}
                  onChange={(e) => setForm((p) => ({ ...p, destinatario: e.target.value }))}
                  placeholder="Nome do destinatário"
                  required
                />
              </div>
              <div className="input">
                <label>Assunto</label>
                <input
                  value={form.assunto}
                  onChange={(e) => setForm((p) => ({ ...p, assunto: e.target.value }))}
                  placeholder="Assunto da notificação"
                  required
                />
              </div>
            </div>
            <div className="input-row">
              <div className="input">
                <label>Tipo</label>
                <select
                  value={form.tipo}
                  onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value }))}
                >
                  <option value="cobrança">Cobrança</option>
                  <option value="reajuste">Reajuste</option>
                  <option value="vistoria">Aviso de Vistoria</option>
                </select>
              </div>
              <div className="input">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                >
                  <option value="pendente">Pendente</option>
                  <option value="enviado">Enviado</option>
                  <option value="arquivado">Arquivado</option>
                </select>
              </div>
            </div>
            <button className="btn accent" type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar notificação'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
};

export default Notifications;
