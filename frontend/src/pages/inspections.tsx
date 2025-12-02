import { useEffect, useMemo, useState } from 'react';
import {
  Inspection,
  createInspection,
  generateInspectionDraft,
  getDashboardSummary,
  getInspections,
} from '../lib/api';

const statusOptions = [
  { value: 'todos', label: 'Todos os Status' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'concluída', label: 'Concluída' },
];

const typeOptions = [
  { value: 'todos', label: 'Todos os Tipos' },
  { value: 'entrada', label: 'Entrada' },
  { value: 'saída', label: 'Saída' },
  { value: 'cautelar', label: 'Cautelar' },
];

const Inspections = () => {
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('todos');
  const [tipo, setTipo] = useState('todos');
  const [summary, setSummary] = useState({
    totalInspections: 0,
    pendingInspections: 0,
  });
  const [iaOpen, setIaOpen] = useState(false);
  const [iaDescription, setIaDescription] = useState('');
  const [iaDraft, setIaDraft] = useState('');
  const [iaLoading, setIaLoading] = useState(false);
  const [form, setForm] = useState({
    endereco: '',
    tipo: 'entrada',
    status: 'pendente',
  });

  const load = async () => {
    setLoading(true);
    try {
      const data = await getInspections({ q: search || undefined, status, tipo });
      setInspections(data);
      const dash = await getDashboardSummary();
      setSummary({
        totalInspections: dash.totalInspections,
        pendingInspections: dash.pendingInspections,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.endereco || !form.tipo) return;
    setLoading(true);
    try {
      const created = await createInspection(form);
      setInspections((prev) => [...prev, created]);
      setForm({ endereco: '', tipo: 'entrada', status: 'pendente' });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateIa = async () => {
    if (!iaDescription.trim()) return;
    setIaLoading(true);
    try {
      const draft = await generateInspectionDraft(iaDescription.trim());
      setIaDraft(draft);
      if (!form.endereco) setForm((p) => ({ ...p, endereco: draft.slice(0, 60) }));
    } catch (err) {
      console.error(err);
    } finally {
      setIaLoading(false);
    }
  };

  const cards = useMemo(
    () => [
      { title: 'Total de vistorias', value: summary.totalInspections },
      { title: 'Pendentes', value: summary.pendingInspections },
    ],
    [summary]
  );

  return (
    <section className="page">
      <div className="header">
        <div>
          <h1>Vistorias</h1>
          <p className="subtitle">Cadastre e acompanhe vistorias</p>
        </div>
        <div className="actions">
          <button className="btn primary" onClick={() => setIaOpen(true)}>
            + Nova Vistoria
          </button>
        </div>
      </div>

      <div className="grid metrics">
        {cards.map((c) => (
          <div key={c.title} className="card">
            <p className="card-muted">{c.title}</p>
            <h2 style={{ margin: '6px 0 0', fontSize: 26 }}>{c.value}</h2>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="input-row">
          <div className="input">
            <label>Buscar por endereço ou vistoriador…</label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ex.: Rua das Flores"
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
            <button className="btn ghost" onClick={load} disabled={loading}>
              Filtrar
            </button>
          </div>
        </div>
      </div>

      {inspections.length === 0 ? (
        <div className="empty">
          Nenhuma vistoria encontrada – Comece criando uma nova vistoria através do chat com a IA
          <div style={{ marginTop: 10 }}>
            <button className="btn primary" onClick={() => setIaOpen(true)}>
              Criar Vistoria
            </button>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="list-header">
            <div>Endereço / referência</div>
            <div>Tipo</div>
            <div>Status</div>
            <div>Data</div>
          </div>
          <div className="list">
            {inspections.map((i) => (
              <div key={i.id} className="list-row">
                <div>{i.endereco}</div>
                <div>
                  <span className="pill gray">{i.tipo}</span>
                </div>
                <div>
                  <span className="pill amber">{i.status}</span>
                </div>
                <div>{new Date(i.data).toLocaleDateString()}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {iaOpen && (
        <div className="card">
          <div className="header">
            <div>
              <p className="section-title">Criar vistoria com IA</p>
              <p className="section-subtitle">
                Descreva a vistoria e gere um checklist inicial.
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
              placeholder="Ex.: Vistoria de entrada para apartamento na Rua X, verificar pintura e hidráulica..."
            />
            <div className="actions">
              <button className="btn primary" onClick={handleGenerateIa} disabled={iaLoading}>
                {iaLoading ? 'Gerando...' : 'Gerar com IA'}
              </button>
            </div>
          </div>

          {iaDraft && (
            <div className="card" style={{ background: '#f9fafb', borderStyle: 'dashed' }}>
              <p className="section-title">Checklist sugerido</p>
              <p className="card-muted">{iaDraft}</p>
            </div>
          )}

          <form onSubmit={handleCreate} className="grid" style={{ gap: 10 }}>
            <div className="input-row">
              <div className="input">
                <label>Endereço</label>
                <input
                  value={form.endereco}
                  onChange={(e) => setForm((p) => ({ ...p, endereco: e.target.value }))}
                  placeholder="Rua, número, bairro"
                  required
                />
              </div>
              <div className="input">
                <label>Tipo</label>
                <select
                  value={form.tipo}
                  onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value }))}
                >
                  <option value="entrada">Entrada</option>
                  <option value="saída">Saída</option>
                  <option value="cautelar">Cautelar</option>
                </select>
              </div>
            </div>
            <div className="input-row">
              <div className="input">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                >
                  <option value="pendente">Pendente</option>
                  <option value="concluída">Concluída</option>
                </select>
              </div>
            </div>
            <button className="btn accent" type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar vistoria'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
};

export default Inspections;
