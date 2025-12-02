import { useEffect, useMemo, useState } from 'react';
import { getContracts, getDashboardSummary, getNotifications, Contract, Notification } from '../lib/api';
import { Page } from '../App';

type Props = {
  onNavigate: (page: Page) => void;
};

const Dashboard = ({ onNavigate }: Props) => {
  const [summary, setSummary] = useState({
    totalContracts: 0,
    activeContracts: 0,
    reviewingContracts: 0,
    pendingNotifications: 0,
    totalInspections: 0,
    pendingInspections: 0,
  });
  const [recentContracts, setRecentContracts] = useState<Contract[]>([]);
  const [pendingNotifications, setPendingNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    getDashboardSummary().then(setSummary).catch(() => {});
    getContracts().then((c) => setRecentContracts(c.slice(-3).reverse())).catch(() => {});
    getNotifications({ status: 'pendente' })
      .then((n) => setPendingNotifications(n.slice(-3).reverse()))
      .catch(() => {});
  }, []);

  const metricCards = useMemo(
    () => [
      { title: 'Contratos cadastrados', value: summary.totalContracts },
      { title: 'Contratos ativos', value: summary.activeContracts },
      { title: 'Em revisão', value: summary.reviewingContracts },
      { title: 'Notificações pendentes', value: summary.pendingNotifications },
    ],
    [summary]
  );

  const quickActions = [
    { title: 'Consulta com IA', desc: 'Tire dúvidas jurídicas', action: () => onNavigate('mentor') },
    { title: 'Meus Contratos', desc: 'Gerenciar contratos', action: () => onNavigate('contracts') },
    { title: 'Notificações', desc: 'Cartas e cobranças', action: () => onNavigate('notifications') },
  ];

  return (
    <section className="page">
      <div className="header">
        <div>
          <h1>Bom dia 👋</h1>
          <p className="subtitle">Aqui está o resumo dos seus contratos</p>
        </div>
        <button className="btn accent" onClick={() => onNavigate('mentor')}>
          Nova Consulta IA
        </button>
      </div>

      <div className="grid metrics">
        {metricCards.map((m) => (
          <div key={m.title} className="card">
            <p className="card-muted">{m.title}</p>
            <h2 style={{ margin: '6px 0 0', fontSize: 26 }}>{m.value}</h2>
          </div>
        ))}
      </div>

      <div className="grid quick">
        {quickActions.map((a) => (
          <div key={a.title} className="card" style={{ cursor: 'pointer' }} onClick={a.action}>
            <h3 className="card-title">{a.title}</h3>
            <p className="card-muted">{a.desc}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="header" style={{ marginBottom: 10 }}>
          <div>
            <p className="section-title">Contratos recentes</p>
            <p className="section-subtitle">Últimos contratos criados</p>
          </div>
          <div className="actions">
            <button className="btn ghost" onClick={() => onNavigate('contracts')}>
              Ver todos
            </button>
            <button className="btn primary" onClick={() => onNavigate('contracts')}>
              Criar contrato
            </button>
          </div>
        </div>
        {recentContracts.length === 0 ? (
          <div className="empty">
            Nenhum contrato ainda.
            <div style={{ marginTop: 8 }}>
              <button className="btn primary" onClick={() => onNavigate('contracts')}>
                Criar primeiro
              </button>
            </div>
          </div>
        ) : (
          <div className="list">
            {recentContracts.map((c) => (
              <div key={c.id} className="table-small-row">
                <div>
                  <strong>{c.titulo}</strong>
                  <div className="helper">{c.endereco}</div>
                </div>
                <span className="pill green">{c.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <div className="header" style={{ marginBottom: 10 }}>
          <div>
            <p className="section-title">Notificações pendentes</p>
            <p className="section-subtitle">Tarefas que precisam de envio</p>
          </div>
          <button className="btn primary" onClick={() => onNavigate('notifications')}>
            Gerar notificação
          </button>
        </div>
        {pendingNotifications.length === 0 ? (
          <div className="empty">
            Nenhuma notificação.
            <div style={{ marginTop: 8 }}>
              <button className="btn primary" onClick={() => onNavigate('notifications')}>
                Gerar notificação
              </button>
            </div>
          </div>
        ) : (
          <div className="list">
            {pendingNotifications.map((n) => (
              <div key={n.id} className="table-small-row">
                <div>
                  <strong>{n.assunto}</strong>
                  <div className="helper">Destinatário: {n.destinatario}</div>
                </div>
                <span className="pill amber">{n.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Dashboard;
