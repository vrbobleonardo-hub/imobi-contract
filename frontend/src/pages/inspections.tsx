import { useEffect, useMemo, useState } from 'react';
import {
  Inspection,
  createInspection,
  generateInspectionDraft,
  getDashboardSummary,
  getInspections,
  analyzeInspectionWithImages,
  InspectionVisionResponse,
} from '../lib/api';

type LocalInspectionPhoto = {
  id: string;
  file: File;
  ambiente: string;
  nota: string;
  previewUrl: string;
};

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
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
  const [photos, setPhotos] = useState<LocalInspectionPhoto[]>([]);
  const [visionResult, setVisionResult] = useState<InspectionVisionResponse | null>(null);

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

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newItems: LocalInspectionPhoto[] = Array.from(files).map((file, idx) => ({
      id: `${Date.now()}-${idx}`,
      file,
      ambiente: '',
      nota: '',
      previewUrl: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...newItems]);
  };

  const updatePhoto = (id: string, data: Partial<LocalInspectionPhoto>) => {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAnalyze = async () => {
    if (!form.endereco || !form.tipo || photos.length === 0) return;
    setAnalyzing(true);
    setError(null);
    try {
      const res = await analyzeInspectionWithImages({
        endereco: form.endereco,
        tipo: form.tipo,
        observacoes: iaDescription || undefined,
        fotos: photos.map((p) => ({
          file: p.file,
          ambiente: p.ambiente,
          nota: p.nota,
        })),
      });
      setVisionResult(res);
      console.log('INSPECTION AI RESULT =>', res);
    } catch (err) {
      setError((err as Error).message);
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveInspectionFromVision = async () => {
    if (!visionResult) {
      alert('Nenhuma análise de IA encontrada. Gere a análise antes de salvar.');
      return;
    }
    if (!form.endereco || !form.tipo) return;
    try {
      const created = await createInspection({
        endereco: form.endereco,
        tipo: form.tipo,
        status: 'pendente',
        data: new Date().toISOString(),
        createdFromAi: true,
        aiSummary: visionResult.laudoGeral,
        aiJson: visionResult,
      });
      setInspections((prev) => [...prev, created]);
      alert('Vistoria criada com base na análise da IA.');
      setPhotos([]);
      setVisionResult(null);
    } catch (err) {
      alert('Não foi possível salvar a vistoria.');
      console.error(err);
    }
  };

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
                  {i.createdFromAi && <span className="pill" style={{ marginLeft: 8 }}>IA</span>}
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

      {/* Nova seção: IA com fotos */}
      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <div className="header">
          <div>
            <h2>Nova Vistoria com IA (fotos)</h2>
            <p className="subtitle">
              Envie fotos dos ambientes e deixe a IA descrever danos e gerar um laudo inicial.
            </p>
          </div>
        </div>

        <div className="grid" style={{ gap: 10 }}>
          <div className="input">
            <label>Endereço</label>
            <input
              value={form.endereco}
              onChange={(e) => setForm((p) => ({ ...p, endereco: e.target.value }))}
              placeholder="Rua, número, bairro"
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
          <div className="input">
            <label>Observações (opcional)</label>
            <textarea
              value={iaDescription}
              onChange={(e) => setIaDescription(e.target.value)}
              placeholder="Ex.: mancha perto do rodapé da cozinha, verificar pintura da suíte..."
            />
          </div>
        </div>

        <div className="input">
          <label>Fotos da vistoria</label>
          <input type="file" multiple accept="image/*" onChange={handleFilesChange} />
        </div>

        {photos.length > 0 && (
          <div className="dash-grid-2">
            {photos.map((p, idx) => (
              <div key={p.id} className="dash-metric-card" style={{ gap: 8 }}>
                <img
                  src={p.previewUrl}
                  alt={`foto-${idx}`}
                  style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 12 }}
                />
                <div className="input">
                  <label>Ambiente</label>
                  <select
                    value={p.ambiente}
                    onChange={(e) => updatePhoto(p.id, { ambiente: e.target.value })}
                  >
                    <option value="">Selecione</option>
                    <option>Sala</option>
                    <option>Cozinha</option>
                    <option>Suíte 1</option>
                    <option>Quarto 1</option>
                    <option>Banheiro social</option>
                    <option>Área de serviço</option>
                    <option>Corredor</option>
                    <option>Varanda</option>
                    <option>Garagem</option>
                    <option>Outro</option>
                  </select>
                </div>
                <div className="input">
                  <label>Nota do corretor</label>
                  <input
                    value={p.nota}
                    onChange={(e) => updatePhoto(p.id, { nota: e.target.value })}
                    placeholder="Ex.: mancha perto do rodapé"
                  />
                </div>
                <button className="btn ghost" onClick={() => removePhoto(p.id)}>
                  Remover foto
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          className="btn primary"
          onClick={handleAnalyze}
          disabled={analyzing || !form.endereco || !form.tipo || photos.length === 0}
        >
          {analyzing ? 'Analisando fotos com IA...' : 'Analisar fotos com IA'}
        </button>
        {error && <p style={{ color: '#f87171' }}>{error}</p>}

        {visionResult && (
          <div className="card" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div className="header">
              <div>
                <h3>Laudo geral da vistoria (IA)</h3>
                <p className="subtitle">
                  {visionResult.source === 'gemini'
                    ? 'Analisado pela IA (Gemini)'
                    : 'Resposta genérica (sem IA ativa de visão)'}
                </p>
                {visionResult.debugReason && visionResult.source === 'fallback' && (
                  <p className="subtitle" style={{ color: '#f97316' }}>
                    Motivo técnico: {visionResult.debugReason}
                  </p>
                )}
              </div>
            </div>
            <p style={{ whiteSpace: 'pre-wrap' }}>{visionResult.laudoGeral}</p>

            <div style={{ marginTop: 12 }}>
              <h4>Análise por foto</h4>
              <div className="dash-grid-2">
                {visionResult.fotos.map((foto) => {
                  const preview = photos.find((p) => p.id === foto.fotoId || p.file.name === foto.fotoId)?.previewUrl;
                  return (
                    <div key={foto.fotoId} className="dash-metric-card" style={{ gap: 8 }}>
                      {preview && (
                        <img
                          src={preview}
                          alt={`foto-${foto.fotoId}`}
                          style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 12 }}
                        />
                      )}
                      <div>
                        <strong>{foto.ambiente || 'Ambiente'}</strong>
                        <p className="dash-metric-sub">{foto.descricao}</p>
                      </div>
                      {foto.danos.length > 0 && (
                        <div className="list" style={{ marginTop: 6 }}>
                          {foto.danos.map((dano, idx) => (
                            <div
                              key={idx}
                              style={{
                                border: '1px solid #e2e8f0',
                                borderRadius: 10,
                                padding: 8,
                                background: '#fff',
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 700 }}>{dano.tipo}</span>
                                <span
                                  className={`pill ${
                                    dano.severidade === 'grave'
                                      ? 'amber'
                                      : dano.severidade === 'moderado'
                                      ? 'gray'
                                      : 'green'
                                  }`}
                                >
                                  {dano.severidade}
                                </span>
                              </div>
                              <div className="dash-metric-sub">{dano.descricao}</div>
                              <div className="dash-metric-sub" style={{ marginTop: 4 }}>
                                Ação: {dano.acaoRecomendada}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <button
                        className="btn ghost"
                        onClick={() =>
                          navigator.clipboard.writeText(
                            `${foto.ambiente}\n${foto.descricao}\n${foto.danos
                              .map(
                                (d) =>
                                  `- ${d.tipo} (${d.severidade}): ${d.descricao}. Recom: ${d.acaoRecomendada}`
                              )
                              .join('\n')}`
                          )
                        }
                      >
                        Copiar texto desta foto
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ marginTop: 12 }}>
              <button className="btn accent" onClick={handleSaveInspectionFromVision}>
                Salvar vistoria
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Inspections;
