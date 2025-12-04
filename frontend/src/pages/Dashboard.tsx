import { useEffect, useMemo, useState } from 'react';
import {
  getContracts,
  getDashboardSummary,
  getNotifications,
  Contract,
  Notification,
  DashboardSummary,
} from '../lib/api';
import { Page } from '../ShellApp';

type Props = {
  onNavigate: (page: Page) => void;
};

const Dashboard = ({ onNavigate }: Props) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [notificationStats, setNotificationStats] = useState({ sentLast30: 0, pendingDrafts: 0 });
  const [recentContracts, setRecentContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [sum, notifications, contracts] = await Promise.all([
          getDashboardSummary(),
          getNotifications(),
          getContracts(),
        ]);

        setSummary(sum);

        // Notificações: enviados últimos 30 dias e pendentes
        const now = new Date();
        const days30Ago = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        const sentLast30 = notifications.filter(
          (n) => n.status === 'enviado' && new Date(n.data) >= days30Ago
        ).length;
        const pendingDrafts = notifications.filter((n) => n.status === 'pendente').length;
        setNotificationStats({ sentLast30, pendingDrafts });

        // Contratos recentes
        const orderedContracts = [...contracts].sort(
          (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
        );
        setRecentContracts(orderedContracts.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const inspectionCompleted = useMemo(() => {
    if (!summary) return 0;
    return summary.totalInspections - summary.pendingInspections;
  }, [summary]);

  return (
    <section className="page">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p className="subtitle">Visão geral do sistema</p>
        </div>
        <button className="btn btn-ia-top" onClick={() => onNavigate('mentor')}>
          Chat IA
        </button>
      </div>

      {/* Seção Contratos */}
      <div className="dashboard-section">
        <div className="dash-section-head">
          <div>
            <h3 className="dash-section-title">Contratos</h3>
            <p className="dash-section-sub">Monitoramento rápido dos contratos</p>
          </div>
        </div>
        <div className="dash-grid-2">
          <DashMetricCard
            label="Ativos"
            value={summary?.activeContracts ?? 0}
            sub="contratos assinados"
          />
          <DashMetricCard label="Vencendo" value={0} sub="próximos 30 dias" todo />
          <DashMetricCard
            label="Em Revisão"
            value={summary?.reviewingContracts ?? 0}
            sub="aguardando análise"
          />
          <DashMetricCard label="Alto Risco" value={0} sub="cláusulas críticas" todo />
        </div>
      </div>

      {/* Seção Vistorias */}
      <div className="dashboard-section">
        <div className="dash-section-head">
          <div>
            <h3 className="dash-section-title">Vistorias</h3>
            <p className="dash-section-sub">Acompanhe as vistorias em andamento</p>
          </div>
        </div>
        <div className="dash-grid-2">
          <DashMetricCard
            label="Pendentes"
            value={summary?.pendingInspections ?? 0}
            sub="aguardando análise"
          />
          <DashMetricCard label="Concluídas" value={inspectionCompleted} sub="últimos 30 dias" />
        </div>
        <div className="dash-cta-vistoria" onClick={() => onNavigate('inspections')}>
          <div>
            <h4>Nova Vistoria</h4>
            <p>Criar laudo com fotos</p>
          </div>
          <div className="dash-cta-icon">→</div>
        </div>
      </div>

      {/* Seção Notificações */}
      <div className="dashboard-section">
        <div className="dash-section-head">
          <div>
            <h3 className="dash-section-title">Notificações</h3>
            <p className="dash-section-sub">Status de envios e rascunhos</p>
          </div>
        </div>
        <div className="dash-grid-2">
          <div className="dash-quick-card">
            <h4>Enviadas</h4>
            <p className="dash-metric-value">{notificationStats.sentLast30}</p>
            <p className="dash-metric-sub">últimos 30 dias</p>
          </div>
          <div className="dash-quick-card">
            <h4>Pendentes</h4>
            <p className="dash-metric-value">{notificationStats.pendingDrafts}</p>
            <p className="dash-metric-sub">rascunhos</p>
          </div>
        </div>
      </div>

      {/* Seção Ações Rápidas */}
      <div className="dashboard-section">
        <div className="dash-section-head">
          <div>
            <h3 className="dash-section-title">Ações rápidas</h3>
            <p className="dash-section-sub">Atalhos para fluxos principais</p>
          </div>
        </div>
        <div className="dash-quick-grid">
          <QuickCard title="Consultar IA" onClick={() => onNavigate('mentor')} />
          <QuickCard title="Nova Vistoria" onClick={() => onNavigate('inspections')} />
          <QuickCard
            title="Nova Rescisão"
            onClick={() => onNavigate('notifications')}
            todo
          />
          <QuickCard title="Notificação" onClick={() => onNavigate('notifications')} />
        </div>
      </div>

      {/* Contratos Recentes */}
      <div className="dashboard-section">
        <div className="dash-section-head">
          <h3 className="dash-section-title">Contratos Recentes</h3>
          <button className="btn ghost" onClick={() => onNavigate('contracts')}>
            Ver todos
          </button>
        </div>
        {loading && <p className="muted">Carregando...</p>}
        {!loading && recentContracts.length === 0 && (
          <div className="dash-empty">
            <div style={{ fontSize: 28 }}>📄</div>
            <p>Nenhum contrato</p>
          </div>
        )}
        {!loading && recentContracts.length > 0 && (
          <div className="dash-recent-list">
            {recentContracts.map((c) => (
              <div key={c.id} className="dash-recent-item">
                <div>
                  <strong>{c.titulo}</strong>
                  <div className="dash-recent-sub">{c.endereco}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

type DashMetricCardProps = {
  label: string;
  value: number;
  sub: string;
  todo?: boolean;
};

const DashMetricCard = ({ label, value, sub, todo }: DashMetricCardProps) => (
  <div className="dash-metric-card">
    <p className="dash-metric-label">{label}</p>
    <p className="dash-metric-value">{value}</p>
    <p className="dash-metric-sub">{sub}</p>
    {todo && <p className="dash-todo">TODO: calcular quando tiver data de término/cláusulas</p>}
  </div>
);

type QuickCardProps = { title: string; onClick: () => void; todo?: boolean };
const QuickCard = ({ title, onClick, todo }: QuickCardProps) => (
  <div className="dash-quick-card" onClick={onClick}>
    <h4>{title}</h4>
    {todo && <p className="dash-todo">TODO fluxo dedicado</p>}
  </div>
);

export default Dashboard;
