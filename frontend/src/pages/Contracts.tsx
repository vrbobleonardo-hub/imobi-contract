import { useEffect, useMemo, useState } from 'react';
import {
  Contract,
  createContract,
  generateContractDraft,
  getContracts,
} from '../lib/api';

const statusOptions = [
  { value: 'todos', label: 'Todos os Status' },
  { value: 'ativo', label: 'Ativo' },
  { value: 'em revisão', label: 'Em revisão' },
  { value: 'rescindido', label: 'Rescindido' },
];

const typeOptions = [
  { value: 'todos', label: 'Todos os Tipos' },
  { value: 'residencial', label: 'Residencial' },
  { value: 'comercial', label: 'Comercial' },
];

const Contracts = () => {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('todos');
  const [tipo, setTipo] = useState('todos');
  const [iaOpen, setIaOpen] = useState(false);
  const [iaDescription, setIaDescription] = useState('');
  const [iaDraft, setIaDraft] = useState('');
  const [iaLoading, setIaLoading] = useState(false);
  const [form, setForm] = useState({
    titulo: '',
    endereco: '',
    tipo: 'residencial',
    status: 'ativo',
  });

  const loadContracts = async () => {
    setLoading(true);
    try {
      const data = await getContracts({
        q: search || undefined,
        status,
        tipo,
      });
      setContracts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContracts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilter = async () => {
    await loadContracts();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titulo || !form.endereco || !form.tipo) return;
    setLoading(true);
    try {
      const created = await createContract(form);
      setContracts((prev) => [...prev, created]);
      setForm({ titulo: '', endereco: '', tipo: 'residencial', status: 'ativo' });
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
      const draft = await generateContractDraft(iaDescription.trim());
      setIaDraft(draft);
      if (!form.titulo) setForm((prev) => ({ ...prev, titulo: draft.slice(0, 60) }));
    } catch (err) {
      console.error(err);
    } finally {
      setIaLoading(false);
    }
  };

  const filteredCount = useMemo(() => contracts.length, [contracts]);

  return (
    <section className="page">
      <div className="header">
        <div>
          <h1>Contratos</h1>
          <p className="subtitle">Gerencie e crie contratos com auxílio da IA</p>
        </div>
        <div className="actions">
          <span className="badge">{filteredCount} cadastrados</span>
          <button className="btn primary" onClick={() => setIaOpen(true)}>
            + Novo
          </button>
        </div>
      </div>

      <div className="card">
        <div className="input-row">
          <div className="input">
            <label>Buscar por nome ou endereço…</label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ex.: Rua das Flores"
            />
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
          <div className="input" style={{ alignSelf: 'flex-end' }}>
            <button className="btn ghost" onClick={handleFilter} disabled={loading}>
              Filtrar
            </button>
          </div>
        </div>
      </div>

      {contracts.length === 0 ? (
        <div className="empty">
          <div style={{ fontSize: 18, marginBottom: 6 }}>Nenhum contrato encontrado</div>
          <div className="helper">Crie seu primeiro contrato usando a IA</div>
          <div style={{ marginTop: 10 }}>
            <button className="btn primary" onClick={() => setIaOpen(true)}>
              Criar com IA
            </button>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="list-header">
            <div>Nome / descrição</div>
            <div>Endereço</div>
            <div>Status</div>
            <div>Tipo</div>
          </div>
          <div className="list">
            {contracts.map((c) => (
              <div key={c.id} className="list-row">
                <div>{c.titulo}</div>
                <div style={{ color: '#475569' }}>{c.endereco}</div>
                <div>
                  <span className="pill green">{c.status}</span>
                </div>
                <div>
                  <span className="pill gray">{c.tipo}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {iaOpen && (
        <div className="card">
          <div className="header">
            <div>
              <p className="section-title">Criar com IA</p>
              <p className="section-subtitle">
                Descreva o contrato que você quer criar e gere um rascunho.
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
              placeholder="Ex.: Contrato de locação residencial entre João (locador) e Maria (locatária), apartamento na Rua X..."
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
                <label>Título</label>
                <input
                  value={form.titulo}
                  onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
                  placeholder="Contrato de locação..."
                  required
                />
              </div>
              <div className="input">
                <label>Endereço</label>
                <input
                  value={form.endereco}
                  onChange={(e) => setForm((p) => ({ ...p, endereco: e.target.value }))}
                  placeholder="Rua, número, bairro"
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
                  <option value="residencial">Residencial</option>
                  <option value="comercial">Comercial</option>
                </select>
              </div>
              <div className="input">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                >
                  <option value="ativo">Ativo</option>
                  <option value="em revisão">Em revisão</option>
                  <option value="rescindido">Rescindido</option>
                </select>
              </div>
            </div>
            <button className="btn accent" type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar contrato'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
};

export default Contracts;
