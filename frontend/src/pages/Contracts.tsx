import { useEffect, useMemo, useState } from 'react';
import {
  Contract,
  Landlord,
  Tenant,
  createContract,
  createLandlord,
  createTenant,
  getContracts,
  getLandlords,
  getTenants,
} from '../lib/api';
import EmptyState from '../components/EmptyState';
import InlineAlert from '../components/InlineAlert';

type ContractFormState = {
  titulo?: string;
  startDate: string;
  endDate: string;
  rentValue: string;
  condoValue: string;
  iptuValue: string;
  depositValue: string;
  dueDay: string;
  city: string;
  state: string;
  fullAddress: string;
  propertyDescription?: string;
  parkingSpaces?: string;
  parkingType?: string;
  parkingNumber?: string;
  district?: string;
  postalCode?: string;
  contractDurationMonths?: string;
  exemptionMonth?: string;
  depositLimitDate?: string;
  contractSignLimitDate?: string;
  keysDeliveryDate?: string;
  rentRecipientName?: string;
  rentRecipientCpf?: string;
  bankName?: string;
  agency?: string;
  account?: string;
  pixKey?: string;
  depositAccountName?: string;
  depositBankName?: string;
  depositAgency?: string;
  depositAccount?: string;
  depositCpf?: string;
  adminName?: string;
  adminPhone?: string;
  adminWhatsapp?: string;
  adminAddress?: string;
  creci?: string;
  insuranceReferenceValue?: string;
  energyCode?: string;
  gasCode?: string;
  waterCode?: string;
};

type QuickPersonForm = {
  fullName: string;
  cpf: string;
  rg: string;
  rgIssuer: string;
  nationality: string;
  profession: string;
  maritalStatus: string;
  maritalRegime?: string;
  spouseName?: string;
  spouseCpf?: string;
  spouseRg?: string;
  address: string;
  email?: string;
  phone?: string;
};

const maritalStatusOptions = [
  { value: 'SOLTEIRO', label: 'Solteiro(a)' },
  { value: 'CASADO', label: 'Casado(a)' },
  { value: 'UNIAO_ESTAVEL', label: 'União estável' },
  { value: 'DIVORCIADO', label: 'Divorciado(a)' },
  { value: 'VIUVO', label: 'Viúvo(a)' },
];

const maritalRegimeOptions = [
  { value: 'COMUNHAO_PARCIAL', label: 'Comunhão parcial' },
  { value: 'COMUNHAO_TOTAL', label: 'Comunhão total' },
  { value: 'SEPARACAO_TOTAL', label: 'Separação total' },
  { value: 'OUTRO', label: 'Outro' },
];

const initialContractForm: ContractFormState = {
  titulo: '',
  startDate: '',
  endDate: '',
  rentValue: '',
  condoValue: '0',
  iptuValue: '0',
  depositValue: '0',
  dueDay: '5',
  city: '',
  state: '',
  fullAddress: '',
  propertyDescription: '',
  parkingSpaces: '',
  parkingType: '',
  parkingNumber: '',
  district: '',
  postalCode: '',
  contractDurationMonths: '',
  exemptionMonth: '',
  depositLimitDate: '',
  contractSignLimitDate: '',
  keysDeliveryDate: '',
  rentRecipientName: '',
  rentRecipientCpf: '',
  bankName: '',
  agency: '',
  account: '',
  pixKey: '',
  depositAccountName: '',
  depositBankName: '',
  depositAgency: '',
  depositAccount: '',
  depositCpf: '',
  adminName: '',
  adminPhone: '',
  adminWhatsapp: '',
  adminAddress: '',
  creci: '',
  insuranceReferenceValue: '',
  energyCode: '',
  gasCode: '',
  waterCode: '',
};

const emptyQuickPerson: QuickPersonForm = {
  fullName: '',
  cpf: '',
  rg: '',
  rgIssuer: '',
  nationality: '',
  profession: '',
  maritalStatus: 'SOLTEIRO',
  maritalRegime: '',
  spouseName: '',
  spouseCpf: '',
  spouseRg: '',
  address: '',
  email: '',
  phone: '',
};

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

  const [landlords, setLandlords] = useState<Landlord[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedLandlordIds, setSelectedLandlordIds] = useState<string[]>([]);
  const [selectedTenantIds, setSelectedTenantIds] = useState<string[]>([]);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [contractForm, setContractForm] = useState<ContractFormState>(initialContractForm);
  const [createError, setCreateError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [creating, setCreating] = useState(false);
  const [generatedText, setGeneratedText] = useState('');
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [globalFeedback, setGlobalFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [personModal, setPersonModal] = useState<{ type: 'tenant' | 'landlord'; open: boolean }>({
    type: 'tenant',
    open: false,
  });
  const [quickPerson, setQuickPerson] = useState<QuickPersonForm>(emptyQuickPerson);
  const [peopleLoading, setPeopleLoading] = useState(false);
  const [peopleQuery, setPeopleQuery] = useState({ landlord: '', tenant: '' });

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

  const loadPeople = async () => {
    setPeopleLoading(true);
    try {
      const [ld, tn] = await Promise.all([
        getLandlords(peopleQuery.landlord ? { q: peopleQuery.landlord } : undefined),
        getTenants(peopleQuery.tenant ? { q: peopleQuery.tenant } : undefined),
      ]);
      setLandlords(ld);
      setTenants(tn);
    } catch (err) {
      console.error(err);
    } finally {
      setPeopleLoading(false);
    }
  };

  useEffect(() => {
    loadContracts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isWizardOpen) {
      loadPeople();
    }
  }, [isWizardOpen]);

  const handleFilter = async () => {
    await loadContracts();
  };

  const toggleSelection = (id: string, kind: 'landlord' | 'tenant') => {
    if (kind === 'landlord') {
      setSelectedLandlordIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    } else {
      setSelectedTenantIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    }
  };

  const goToStep2 = () => {
    if (!selectedLandlordIds.length || !selectedTenantIds.length) {
      setCreateError('Selecione pelo menos um locador e um locatário antes de avançar.');
      return;
    }
    setCreateError('');
    setWizardStep(2);
  };

  const resetWizard = () => {
    setWizardStep(1);
    setSelectedLandlordIds([]);
    setSelectedTenantIds([]);
    setContractForm(initialContractForm);
    setGeneratedText('');
    setCreateError('');
    setSuccessMessage('');
  };

  const closeWizard = () => {
    resetWizard();
    setIsWizardOpen(false);
  };

  const handleOpenWizard = () => {
    resetWizard();
    setGlobalFeedback(null);
    setIsWizardOpen(true);
  };

  const handleCreateContract = async () => {
    if (!selectedLandlordIds.length || !selectedTenantIds.length) {
      setCreateError('Selecione pelo menos um locador e um locatário antes de gerar o contrato.');
      return;
    }
    if (!contractForm.startDate || !contractForm.endDate || !contractForm.rentValue || !contractForm.fullAddress) {
      setCreateError('Preencha datas, valor de aluguel e endereço completo.');
      return;
    }
    if (!contractForm.city || !contractForm.state) {
      setCreateError('Cidade e UF do imóvel são obrigatórios.');
      return;
    }
    if (!contractForm.dueDay) {
      setCreateError('Informe o dia de vencimento.');
      return;
    }

    setCreating(true);
    setCreateError('');
    try {
      console.log('[contracts] enviando payload', { ...contractForm, landlordIds: selectedLandlordIds, tenantIds: selectedTenantIds });
      const payload = {
        landlordIds: selectedLandlordIds,
        tenantIds: selectedTenantIds,
        titulo: contractForm.titulo || undefined,
        startDate: contractForm.startDate,
        endDate: contractForm.endDate,
        rentValue: Number(contractForm.rentValue),
        condoValue: Number(contractForm.condoValue || 0),
        iptuValue: Number(contractForm.iptuValue || 0),
        depositValue: Number(contractForm.depositValue || 0),
        dueDay: Number(contractForm.dueDay),
        city: contractForm.city,
        state: contractForm.state,
        fullAddress: contractForm.fullAddress,
        propertyDescription: contractForm.propertyDescription,
        parkingSpaces: contractForm.parkingSpaces ? Number(contractForm.parkingSpaces) : undefined,
        parkingType: contractForm.parkingType,
        parkingNumber: contractForm.parkingNumber,
        district: contractForm.district,
        postalCode: contractForm.postalCode,
        contractDurationMonths: contractForm.contractDurationMonths
          ? Number(contractForm.contractDurationMonths)
          : undefined,
        exemptionMonth: contractForm.exemptionMonth ? Number(contractForm.exemptionMonth) : undefined,
        depositLimitDate: contractForm.depositLimitDate || undefined,
        contractSignLimitDate: contractForm.contractSignLimitDate || undefined,
        keysDeliveryDate: contractForm.keysDeliveryDate || undefined,
        rentRecipientName: contractForm.rentRecipientName || undefined,
        rentRecipientCpf: contractForm.rentRecipientCpf?.replace(/\D/g, '') || undefined,
        bankName: contractForm.bankName || undefined,
        agency: contractForm.agency || undefined,
        account: contractForm.account || undefined,
        pixKey: contractForm.pixKey || undefined,
        depositAccountName: contractForm.depositAccountName || undefined,
        depositBankName: contractForm.depositBankName || undefined,
        depositAgency: contractForm.depositAgency || undefined,
        depositAccount: contractForm.depositAccount || undefined,
        depositCpf: contractForm.depositCpf?.replace(/\D/g, '') || undefined,
        adminName: contractForm.adminName || undefined,
        adminPhone: contractForm.adminPhone || undefined,
        adminWhatsapp: contractForm.adminWhatsapp || undefined,
        adminAddress: contractForm.adminAddress || undefined,
        creci: contractForm.creci || undefined,
        insuranceReferenceValue: contractForm.insuranceReferenceValue
          ? Number(contractForm.insuranceReferenceValue)
          : undefined,
        energyCode: contractForm.energyCode || undefined,
        gasCode: contractForm.gasCode || undefined,
        waterCode: contractForm.waterCode || undefined,
      };

      const result = await createContract(payload);
      setGeneratedText(result.generatedText);
      setContracts((prev) => [result.contract, ...prev]);
      setSuccessMessage('Contrato salvo com sucesso.');
      setGlobalFeedback({ type: 'success', message: 'Contrato salvo com sucesso.' });
      closeWizard();
    } catch (err: any) {
      setCreateError('Não foi possível salvar agora. Verifique os dados e tente novamente.');
      setGlobalFeedback({ type: 'error', message: 'Não foi possível salvar o contrato. Revise os dados e tente novamente.' });
    } finally {
      setCreating(false);
    }
  };

  const filteredCount = useMemo(() => contracts.length, [contracts]);
  const expiringSoon = useMemo(() => {
    const now = new Date();
    const thirty = 30 * 24 * 60 * 60 * 1000;
    return contracts.filter((c) => {
      if (!c.endDate) return false;
      const end = new Date(c.endDate);
      return end.getTime() - now.getTime() <= thirty && end.getTime() >= now.getTime();
    }).length;
  }, [contracts]);

  const filteredLandlords = landlords.filter((l) =>
    `${l.fullName} ${l.email ?? ''} ${l.cpf}`.toLowerCase().includes(peopleQuery.landlord.toLowerCase())
  );
  const filteredTenants = tenants.filter((t) =>
    `${t.fullName} ${t.email ?? ''} ${t.cpf}`.toLowerCase().includes(peopleQuery.tenant.toLowerCase())
  );

  const handleQuickPersonSave = async () => {
    if (!quickPerson.fullName || !quickPerson.cpf || !quickPerson.rg || !quickPerson.rgIssuer || !quickPerson.address) {
      setCreateError('Preencha os campos obrigatórios do cadastro rápido.');
      return;
    }
    if (
      (quickPerson.maritalStatus === 'CASADO' || quickPerson.maritalStatus === 'UNIAO_ESTAVEL') &&
      !quickPerson.spouseName
    ) {
      setCreateError('Informe o cônjuge para casados ou união estável.');
      return;
    }
    try {
      const payload = {
        ...quickPerson,
        cpf: quickPerson.cpf.replace(/\D/g, ''),
        spouseCpf: quickPerson.spouseCpf?.replace(/\D/g, ''),
      };
      if (personModal.type === 'tenant') {
        const created = await createTenant(payload as any);
        setTenants((prev) => [created, ...prev]);
        setSelectedTenantIds((prev) => [...prev, created.id]);
      } else {
        const created = await createLandlord(payload as any);
        setLandlords((prev) => [created, ...prev]);
        setSelectedLandlordIds((prev) => [...prev, created.id]);
      }
      setPersonModal((p) => ({ ...p, open: false }));
      setQuickPerson(emptyQuickPerson);
      setCreateError('');
    } catch (err: any) {
      setCreateError(err?.message || 'Erro ao salvar cadastro rápido.');
    }
  };

  const renderChips = (ids: string[], list: (Landlord | Tenant)[], onRemove: (id: string) => void) => (
    <div className="chip-row">
      {ids.map((id) => {
        const person = list.find((p) => p.id === id);
        return (
          <span key={id} className="pill blue" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {person?.fullName || 'Selecionado'}
            <button className="btn ghost" onClick={() => onRemove(id)} style={{ padding: '0 6px' }}>
              ✕
            </button>
          </span>
        );
      })}
      {ids.length === 0 && <span className="muted">Nenhum selecionado</span>}
    </div>
  );

  const disableSave =
    creating ||
    !selectedLandlordIds.length ||
    !selectedTenantIds.length ||
    !contractForm.startDate ||
    !contractForm.endDate ||
    !contractForm.rentValue ||
    !contractForm.fullAddress ||
    !contractForm.city ||
    !contractForm.state ||
    !contractForm.dueDay;

  return (
    <section className="page">
      <div className="header">
        <div>
          <h1>Contratos</h1>
          <p className="subtitle">Organize contratos, datas e valores em um só lugar.</p>
        </div>
        <div className="actions">
          <span className="badge">{filteredCount} cadastrados</span>
          <button className="btn primary" onClick={handleOpenWizard}>
            + Novo contrato
          </button>
        </div>
      </div>

      {globalFeedback && <InlineAlert type={globalFeedback.type} message={globalFeedback.message} />}

      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <div className="input-row">
          <div className="input">
            <label>Buscar por nome ou endereço…</label>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Ex.: Rua das Flores" />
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
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <SummaryCard title="Total de contratos" value={contracts.length} />
          <SummaryCard title="Contratos ativos" value={contracts.filter((c) => c.status === 'ativo').length} />
          <SummaryCard title="Vencendo em 30 dias" value={expiringSoon} />
        </div>
      </div>

      {contracts.length === 0 ? (
        <EmptyState
          title="Nenhum contrato cadastrado ainda"
          description="Crie seu primeiro contrato para organizar locações e gerar documentos completos em poucos cliques."
          actionLabel="+ Novo contrato"
          onAction={handleOpenWizard}
          icon="📄"
        />
      ) : (
        <div className="card">
          <div className="list-header">
            <div>Título</div>
            <div>Locadores</div>
            <div>Locatários</div>
            <div>Status</div>
            <div>Início</div>
            <div>Fim</div>
            <div>Valor</div>
          </div>
          <div className="list">
            {contracts.map((c) => (
              <div key={c.id} className="list-row">
                <div>{c.titulo}</div>
                <div className="muted">{(c.landlords || []).map((p) => p.fullName).join(', ') || '—'}</div>
                <div className="muted">{(c.tenants || []).map((p) => p.fullName).join(', ') || '—'}</div>
                <div>
                  <span className="pill green">{c.status}</span>
                </div>
                <div>{c.startDate ? new Date(c.startDate).toLocaleDateString() : '—'}</div>
                <div>{c.endDate ? new Date(c.endDate).toLocaleDateString() : '—'}</div>
                <div>{c.rentValue ? `R$ ${c.rentValue?.toLocaleString('pt-BR')}` : '—'}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isWizardOpen && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 940, width: '90vw' }}>
            <div className="modal-header">
              <div className="header" style={{ alignItems: 'flex-start' }}>
                <div>
                  <p className="section-title">Novo contrato</p>
                  <p className="section-subtitle">Etapa {wizardStep} de 3 — configure partes, condições e revise.</p>
                </div>
                <button className="btn ghost" onClick={closeWizard}>
                  Fechar
                </button>
              </div>
            </div>
            <div className="modal-body">
              {successMessage && <InlineAlert type="success" message={successMessage} />}
              {createError && <InlineAlert type="error" message={createError} />}
              <div className="wizard-steps">
                {[1, 2, 3].map((step) => (
                  <div key={step} className={`wizard-step ${wizardStep === step ? 'active' : ''}`}>
                    <span className="wizard-number">{step}</span>
                    <span>{step === 1 ? 'Etapa 1 • Partes' : step === 2 ? 'Etapa 2 • Condições' : 'Etapa 3 • Revisão'}</span>
                  </div>
                ))}
              </div>

              {wizardStep === 1 && (
                <div className="grid" style={{ gap: 16 }}>
                  <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="input">
                      <div className="input-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                        <label>Locadores</label>
                        <button className="btn ghost" onClick={() => setPersonModal({ type: 'landlord', open: true })}>
                          Cadastrar locador
                        </button>
                      </div>
                      <input
                        placeholder="Buscar locadores por nome ou CPF"
                        value={peopleQuery.landlord}
                        onChange={(e) => setPeopleQuery((p) => ({ ...p, landlord: e.target.value }))}
                      />
                      <div className="select-list" style={{ maxHeight: 220 }}>
                        {filteredLandlords.map((l) => (
                          <label key={l.id} className="checkbox select-item">
                            <input
                              type="checkbox"
                              checked={selectedLandlordIds.includes(l.id)}
                              onChange={() => toggleSelection(l.id, 'landlord')}
                            />
                            <div>
                              <strong>{l.fullName}</strong>
                              <p className="muted" style={{ margin: 0 }}>
                                CPF {l.cpf} {l.email ? `• ${l.email}` : ''}
                              </p>
                            </div>
                          </label>
                        ))}
                        {filteredLandlords.length === 0 && (
                          <p className="muted">
                            Nenhum locador cadastrado ainda. Clique em "Cadastrar novo locador" para criar o primeiro.
                          </p>
                        )}
                      </div>
                      <div className="muted" style={{ marginTop: 6 }}>
                        Selecionados:
                      </div>
                      {renderChips(selectedLandlordIds, landlords, (id) => toggleSelection(id, 'landlord'))}
                    </div>

                    <div className="input">
                      <div className="input-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                        <label>Locatários</label>
                        <button className="btn ghost" onClick={() => setPersonModal({ type: 'tenant', open: true })}>
                          Cadastrar locatário
                        </button>
                      </div>
                      <input
                        placeholder="Buscar locatários por nome ou CPF"
                        value={peopleQuery.tenant}
                        onChange={(e) => setPeopleQuery((p) => ({ ...p, tenant: e.target.value }))}
                      />
                      <div className="select-list" style={{ maxHeight: 220 }}>
                        {filteredTenants.map((t) => (
                          <label key={t.id} className="checkbox select-item">
                            <input
                              type="checkbox"
                              checked={selectedTenantIds.includes(t.id)}
                              onChange={() => toggleSelection(t.id, 'tenant')}
                            />
                            <div>
                              <strong>{t.fullName}</strong>
                              <p className="muted" style={{ margin: 0 }}>
                                CPF {t.cpf} {t.email ? `• ${t.email}` : ''}
                              </p>
                            </div>
                          </label>
                        ))}
                        {filteredTenants.length === 0 && (
                          <p className="muted">
                            Nenhum locatário cadastrado ainda. Clique em "Cadastrar novo locatário" para criar o primeiro.
                          </p>
                        )}
                      </div>
                      <div className="muted" style={{ marginTop: 6 }}>
                        Selecionados:
                      </div>
                      {renderChips(selectedTenantIds, tenants, (id) => toggleSelection(id, 'tenant'))}
                    </div>
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="grid" style={{ gap: 16 }}>
                  <div className="section-block">
                    <h4>Dados do imóvel</h4>
                    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                      <div className="input">
                        <label>Título interno</label>
                        <input
                          value={contractForm.titulo}
                          onChange={(e) => setContractForm((p) => ({ ...p, titulo: e.target.value }))}
                          placeholder="Contrato de locação..."
                        />
                      </div>
                      <div className="input">
                        <label>Endereço completo *</label>
                        <input
                          value={contractForm.fullAddress}
                          onChange={(e) => setContractForm((p) => ({ ...p, fullAddress: e.target.value }))}
                          placeholder="Rua, número, bairro"
                        />
                      </div>
                      <div className="input">
                        <label>Cidade *</label>
                        <input
                          value={contractForm.city}
                          onChange={(e) => setContractForm((p) => ({ ...p, city: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>UF *</label>
                        <input
                          value={contractForm.state}
                          onChange={(e) => setContractForm((p) => ({ ...p, state: e.target.value.toUpperCase() }))}
                          maxLength={2}
                        />
                      </div>
                      <div className="input">
                        <label>Bairro</label>
                        <input
                          value={contractForm.district}
                          onChange={(e) => setContractForm((p) => ({ ...p, district: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>CEP</label>
                        <input
                          value={contractForm.postalCode}
                          onChange={(e) => setContractForm((p) => ({ ...p, postalCode: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>Complemento / descrição</label>
                        <input
                          value={contractForm.propertyDescription}
                          onChange={(e) => setContractForm((p) => ({ ...p, propertyDescription: e.target.value }))}
                          placeholder="Bloco, ap, vagas..."
                        />
                      </div>
                      <div className="input">
                        <label>Vagas de garagem</label>
                        <input
                          value={contractForm.parkingSpaces}
                          onChange={(e) => setContractForm((p) => ({ ...p, parkingSpaces: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>Tipo da vaga</label>
                        <input
                          value={contractForm.parkingType}
                          onChange={(e) => setContractForm((p) => ({ ...p, parkingType: e.target.value }))}
                          placeholder="Coberta / descoberta"
                        />
                      </div>
                      <div className="input">
                        <label>Número da vaga</label>
                        <input
                          value={contractForm.parkingNumber}
                          onChange={(e) => setContractForm((p) => ({ ...p, parkingNumber: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="section-block">
                    <h4>Condições financeiras</h4>
                    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                      <div className="input">
                        <label>Data de início *</label>
                        <input
                          type="date"
                          value={contractForm.startDate}
                          onChange={(e) => setContractForm((p) => ({ ...p, startDate: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>Data de término *</label>
                        <input
                          type="date"
                          value={contractForm.endDate}
                          onChange={(e) => setContractForm((p) => ({ ...p, endDate: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>Prazo (meses)</label>
                        <input
                          type="number"
                          value={contractForm.contractDurationMonths}
                          onChange={(e) => setContractForm((p) => ({ ...p, contractDurationMonths: e.target.value }))}
                          placeholder="Ex.: 30"
                        />
                      </div>
                      <div className="input">
                        <label>Mês de isenção da multa</label>
                        <input
                          type="number"
                          value={contractForm.exemptionMonth}
                          onChange={(e) => setContractForm((p) => ({ ...p, exemptionMonth: e.target.value }))}
                          placeholder="Ex.: 12"
                        />
                      </div>
                      <div className="input">
                        <label>Aluguel (R$) *</label>
                        <input
                          type="number"
                          value={contractForm.rentValue}
                          onChange={(e) => setContractForm((p) => ({ ...p, rentValue: e.target.value }))}
                          placeholder="2000"
                        />
                      </div>
                      <div className="input">
                        <label>Condomínio (R$)</label>
                        <input
                          type="number"
                          value={contractForm.condoValue}
                          onChange={(e) => setContractForm((p) => ({ ...p, condoValue: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>IPTU (R$)</label>
                        <input
                          type="number"
                          value={contractForm.iptuValue}
                          onChange={(e) => setContractForm((p) => ({ ...p, iptuValue: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>Caução (R$)</label>
                        <input
                          type="number"
                          value={contractForm.depositValue}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositValue: e.target.value }))}
                          placeholder="Valor total"
                        />
                      </div>
                      <div className="input">
                        <label>Dia de vencimento *</label>
                        <input
                          type="number"
                          value={contractForm.dueDay}
                          onChange={(e) => setContractForm((p) => ({ ...p, dueDay: e.target.value }))}
                          min={1}
                          max={31}
                        />
                      </div>
                      <div className="input">
                        <label>Dados bancários (nome/CPF)</label>
                        <input
                          value={contractForm.rentRecipientName}
                          onChange={(e) => setContractForm((p) => ({ ...p, rentRecipientName: e.target.value }))}
                          placeholder="Titular da conta"
                        />
                        <input
                          value={contractForm.rentRecipientCpf}
                          onChange={(e) => setContractForm((p) => ({ ...p, rentRecipientCpf: e.target.value }))}
                          placeholder="CPF"
                          style={{ marginTop: 6 }}
                        />
                      </div>
                      <div className="input">
                        <label>Banco / Agência / Conta</label>
                        <input
                          value={contractForm.bankName}
                          onChange={(e) => setContractForm((p) => ({ ...p, bankName: e.target.value }))}
                          placeholder="Banco"
                        />
                        <input
                          value={contractForm.agency}
                          onChange={(e) => setContractForm((p) => ({ ...p, agency: e.target.value }))}
                          placeholder="Agência"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.account}
                          onChange={(e) => setContractForm((p) => ({ ...p, account: e.target.value }))}
                          placeholder="Conta"
                          style={{ marginTop: 6 }}
                        />
                      </div>
                      <div className="input">
                        <label>PIX</label>
                        <input
                          value={contractForm.pixKey}
                          onChange={(e) => setContractForm((p) => ({ ...p, pixKey: e.target.value }))}
                          placeholder="Chave PIX"
                        />
                      </div>
                      <div className="input">
                        <label>Dados da caução</label>
                        <input
                          value={contractForm.depositAccountName}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositAccountName: e.target.value }))}
                          placeholder="Titular conta caução"
                        />
                        <input
                          value={contractForm.depositBankName}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositBankName: e.target.value }))}
                          placeholder="Banco caução"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.depositAgency}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositAgency: e.target.value }))}
                          placeholder="Agência"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.depositAccount}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositAccount: e.target.value }))}
                          placeholder="Conta"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.depositCpf}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositCpf: e.target.value }))}
                          placeholder="CPF"
                          style={{ marginTop: 6 }}
                        />
                      </div>
                      <div className="input">
                        <label>Datas de caução e assinatura</label>
                        <input
                          type="date"
                          value={contractForm.depositLimitDate}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositLimitDate: e.target.value }))}
                        />
                        <input
                          type="date"
                          value={contractForm.contractSignLimitDate}
                          onChange={(e) => setContractForm((p) => ({ ...p, contractSignLimitDate: e.target.value }))}
                          style={{ marginTop: 6 }}
                        />
                        <input
                          type="date"
                          value={contractForm.keysDeliveryDate}
                          onChange={(e) => setContractForm((p) => ({ ...p, keysDeliveryDate: e.target.value }))}
                          style={{ marginTop: 6 }}
                        />
                      </div>
                      <div className="input">
                        <label>Dados da administradora</label>
                        <input
                          value={contractForm.adminName}
                          onChange={(e) => setContractForm((p) => ({ ...p, adminName: e.target.value }))}
                          placeholder="Nome"
                        />
                        <input
                          value={contractForm.adminPhone}
                          onChange={(e) => setContractForm((p) => ({ ...p, adminPhone: e.target.value }))}
                          placeholder="Telefone"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.adminWhatsapp}
                          onChange={(e) => setContractForm((p) => ({ ...p, adminWhatsapp: e.target.value }))}
                          placeholder="WhatsApp"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.adminAddress}
                          onChange={(e) => setContractForm((p) => ({ ...p, adminAddress: e.target.value }))}
                          placeholder="Endereço"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.creci}
                          onChange={(e) => setContractForm((p) => ({ ...p, creci: e.target.value }))}
                          placeholder="CRECI"
                          style={{ marginTop: 6 }}
                        />
                      </div>
                      <div className="input">
                        <label>Valor de referência (seguro)</label>
                        <input
                          type="number"
                          value={contractForm.insuranceReferenceValue}
                          onChange={(e) => setContractForm((p) => ({ ...p, insuranceReferenceValue: e.target.value }))}
                          placeholder="Ex.: 300000"
                        />
                      </div>
                      <div className="input">
                        <label>Códigos de instalação</label>
                        <input
                          value={contractForm.energyCode}
                          onChange={(e) => setContractForm((p) => ({ ...p, energyCode: e.target.value }))}
                          placeholder="Energia"
                        />
                        <input
                          value={contractForm.gasCode}
                          onChange={(e) => setContractForm((p) => ({ ...p, gasCode: e.target.value }))}
                          placeholder="Gás"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.waterCode}
                          onChange={(e) => setContractForm((p) => ({ ...p, waterCode: e.target.value }))}
                          placeholder="Água/Esgoto"
                          style={{ marginTop: 6 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="grid" style={{ gap: 16 }}>
                  <p className="section-subtitle">Confira o resumo antes de salvar.</p>
                  <div className="card" style={{ background: '#f8fafc' }}>
                    <strong>{contractForm.titulo || 'Contrato de locação'}</strong>
                    <p className="muted" style={{ marginTop: 4 }}>
                      {contractForm.fullAddress || 'Endereço não informado'}
                    </p>
                    <p className="muted">
                      Início {contractForm.startDate || '—'} • Fim {contractForm.endDate || '—'} • Aluguel R${' '}
                      {contractForm.rentValue || '—'}
                    </p>
                  </div>
                  <textarea
                    value={generatedText || 'O contrato será gerado com base nos dados informados.'}
                    readOnly
                    style={{ width: '100%', minHeight: 220, whiteSpace: 'pre-wrap' }}
                  />
                </div>
              )}
            </div>

            <div className="modal-footer">
              {wizardStep === 1 && (
                <button className="btn primary" onClick={goToStep2}>
                  Avançar para dados do imóvel
                </button>
              )}
              {wizardStep === 2 && (
                <>
                  <button className="btn ghost" onClick={() => setWizardStep(1)}>
                    Voltar
                  </button>
                  <button className="btn primary" onClick={() => setWizardStep(3)}>
                    Avançar para resumo
                  </button>
                </>
              )}
              {wizardStep === 3 && (
                <>
                  <button className="btn ghost" onClick={() => setWizardStep(2)}>
                    Voltar
                  </button>
                  <button className="btn primary" onClick={handleCreateContract} disabled={disableSave}>
                    {creating ? 'Salvando...' : 'Salvar contrato'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {personModal.open && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 720 }}>
            <div className="modal-header">
              <div className="header" style={{ margin: 0 }}>
                <h3 style={{ margin: 0 }}>Cadastro rápido de {personModal.type === 'tenant' ? 'locatário' : 'locador'}</h3>
                <button className="btn ghost" onClick={() => setPersonModal((p) => ({ ...p, open: false }))}>
                  Fechar
                </button>
              </div>
            </div>
            <div className="modal-body">
              {createError && <p style={{ color: '#ef4444', margin: 0 }}>{createError}</p>}
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="input">
                  <label>Nome completo *</label>
                  <input
                    value={quickPerson.fullName}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, fullName: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>CPF *</label>
                  <input
                    value={quickPerson.cpf}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, cpf: e.target.value.replace(/[^\d.-]/g, '') }))}
                    placeholder="000.000.000-00"
                  />
                </div>
                <div className="input">
                  <label>RG *</label>
                  <input
                    value={quickPerson.rg}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, rg: e.target.value.replace(/[^\dA-Za-z.-]/g, '') }))}
                  />
                </div>
                <div className="input">
                  <label>Órgão emissor *</label>
                  <input
                    value={quickPerson.rgIssuer}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, rgIssuer: e.target.value }))}
                    placeholder="SSP/UF"
                  />
                </div>
                <div className="input">
                  <label>Nacionalidade *</label>
                  <input
                    value={quickPerson.nationality}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, nationality: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Profissão *</label>
                  <input
                    value={quickPerson.profession}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, profession: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Estado civil *</label>
                  <select
                    value={quickPerson.maritalStatus}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, maritalStatus: e.target.value }))}
                  >
                    {maritalStatusOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                {(quickPerson.maritalStatus === 'CASADO' || quickPerson.maritalStatus === 'UNIAO_ESTAVEL') && (
                  <>
                    <div className="input">
                      <label>Regime</label>
                      <select
                        value={quickPerson.maritalRegime}
                        onChange={(e) => setQuickPerson((p) => ({ ...p, maritalRegime: e.target.value }))}
                      >
                        <option value="">Selecione</option>
                        {maritalRegimeOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="input">
                      <label>Nome do cônjuge</label>
                      <input
                        value={quickPerson.spouseName}
                        onChange={(e) => setQuickPerson((p) => ({ ...p, spouseName: e.target.value }))}
                      />
                    </div>
                    <div className="input">
                      <label>CPF do cônjuge</label>
                      <input
                        value={quickPerson.spouseCpf}
                        onChange={(e) => setQuickPerson((p) => ({ ...p, spouseCpf: e.target.value.replace(/[^\d.-]/g, '') }))}
                      />
                    </div>
                    <div className="input">
                      <label>RG do cônjuge</label>
                      <input
                        value={quickPerson.spouseRg}
                        onChange={(e) => setQuickPerson((p) => ({ ...p, spouseRg: e.target.value }))}
                      />
                    </div>
                  </>
                )}
                <div className="input" style={{ gridColumn: '1 / -1' }}>
                  <label>Endereço completo *</label>
                  <input
                    value={quickPerson.address}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, address: e.target.value }))}
                    placeholder="Rua, número, bairro, cidade/UF"
                  />
                </div>
                <div className="input">
                  <label>E-mail</label>
                  <input value={quickPerson.email} onChange={(e) => setQuickPerson((p) => ({ ...p, email: e.target.value }))} />
                </div>
                <div className="input">
                  <label>Telefone</label>
                  <input value={quickPerson.phone} onChange={(e) => setQuickPerson((p) => ({ ...p, phone: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn ghost" onClick={() => setPersonModal((p) => ({ ...p, open: false }))}>
                Cancelar
              </button>
              <button className="btn primary" onClick={handleQuickPersonSave}>
                Salvar pessoa
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

const SummaryCard = ({ title, value }: { title: string; value: number }) => (
  <div className="card" style={{ padding: 14, display: 'grid', gap: 6 }}>
    <p className="muted" style={{ margin: 0 }}>
      {title}
    </p>
    <h3 style={{ margin: 0, fontSize: 22 }}>{value}</h3>
  </div>
);

export default Contracts;
