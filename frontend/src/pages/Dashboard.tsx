import { useEffect, useMemo, useState } from 'react';
import {
  DashboardSummary,
  getDashboardSummary,
  getContracts,
  getNotifications,
  getSubscriptionStatus,
  Contract,
} from '../lib/api';
import { Page } from '../ShellApp';

type Props = {
  onNavigate: (page: Page) => void;
  subscriptionStatus?: { active?: boolean; planId?: string };
};

type MetricCard = { title: string; value: number | string; sub: string; color?: string };

const Dashboard = ({ onNavigate, subscriptionStatus }: Props) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [notificationStats, setNotificationStats] = useState({ sentLast30: 0, pendingDrafts: 0 });
  const [recentContracts, setRecentContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [subInfo, setSubInfo] = useState<{ label: string; active: boolean }>({
    label: subscriptionStatus?.active ? 'Ativa' : 'Sem assinatura',
    active: Boolean(subscriptionStatus?.active),
  });

  const userEmail = useMemo(() => localStorage.getItem('imobi_email') || '', []);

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

        const now = new Date();
        const days30Ago = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        const sentLast30 = notifications.filter(
          (n) => n.status === 'enviado' && new Date(n.data) >= days30Ago
        ).length;
        const pendingDrafts = notifications.filter((n) => n.status === 'pendente').length;
        setNotificationStats({ sentLast30, pendingDrafts });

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

  useEffect(() => {
    if (!userEmail) return;
    getSubscriptionStatus(userEmail)
      .then((data) => {
        setSubInfo({
          label: data.hasActiveSubscription
            ? `Ativa • ${data.planId ?? 'Plano'}`
            : 'Sem assinatura / pendente',
          active: data.hasActiveSubscription,
        });
      })
      .catch(() => {
        setSubInfo({ label: 'Sem assinatura / pendente', active: false });
      });
  }, [userEmail]);

  const inspectionCompleted = useMemo(() => {
    if (!summary) return 0;
    return summary.totalInspections - summary.pendingInspections;
  }, [summary]);

  const metrics: MetricCard[] = [
    {
      title: 'Contratos Ativos',
      value: loading ? '—' : summary?.activeContracts ?? 0,
      sub: 'contratos em andamento',
    },
    {
      title: 'Vistorias em Aberto',
      value: loading ? '—' : summary?.pendingInspections ?? 0,
      sub: 'aguardando conclusão',
    },
    {
      title: 'Notificações Pendentes',
      value: loading ? '—' : summary?.pendingNotifications ?? 0,
      sub: 'avisos não enviados',
    },
    {
      title: 'Assinatura',
      value: subInfo.label,
      sub: subInfo.active ? 'assinatura ativa' : 'sem assinatura',
      color: subInfo.active ? '#15803d' : '#92400e',
    },
  ];

  const proximosVencimentos = [
    { nome: 'Contrato Loja Central', tipo: 'Contrato', vencimento: '12/02/2025' },
    { nome: 'Aluguel Rua das Flores, 120', tipo: 'Aluguel', vencimento: '18/02/2025' },
    { nome: 'Condomínio Torre B', tipo: 'Condomínio', vencimento: '25/02/2025' },
  ];

  const atividades = [
    { texto: 'Contrato “Rua das Flores” criado', data: 'Hoje 09:30', cor: '#2563eb' },
    { texto: 'Vistoria do apto 303 concluída', data: 'Ontem 16:10', cor: '#16a34a' },
    { texto: 'Notificação enviada para João Silva', data: 'Ontem 10:05', cor: '#f59e0b' },
  ];

  return (
    <div className="dashboard-root">
      <div className="dashboard-grid metrics">
        {metrics.map((m) => (
          <div key={m.title} className="dashboard-card metric">
            <p className="dashboard-metric-title">{m.title}</p>
            <p className="dashboard-metric-value" style={{ color: m.color }}>
              {m.value}
            </p>
            <p className="dashboard-metric-sub">{m.sub}</p>
          </div>
        ))}
      </div>

      <div className="dashboard-grid halves">
        <div className="dashboard-card">
          <div className="dashboard-section-head">
            <div>
              <p className="dashboard-section-sub">Próximos vencimentos</p>
              <h3 className="dashboard-section-title">Alertas de prazo</h3>
            </div>
          </div>
          <div className="dashboard-table">
            {proximosVencimentos.map((item, idx) => (
              <div key={idx} className="dashboard-table-row">
                <div>
                  <p className="dashboard-table-title">{item.nome}</p>
                  <p className="dashboard-table-sub">{item.tipo}</p>
                </div>
                <span className="dashboard-pill">{item.vencimento}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-section-head">
            <div>
              <p className="dashboard-section-sub">Atividade recente</p>
              <h3 className="dashboard-section-title">Movimentações</h3>
            </div>
          </div>
          <div className="dashboard-timeline">
            {atividades.map((item, idx) => (
              <div key={idx} className="dashboard-timeline-item">
                <span className="dashboard-dot" style={{ background: item.cor }} />
                <div>
                  <p className="dashboard-table-title">{item.texto}</p>
                  <p className="dashboard-table-sub">{item.data}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-card">
        <div className="dashboard-section-head">
          <div>
            <p className="dashboard-section-sub">Contratos recentes</p>
            <h3 className="dashboard-section-title">Últimos 5 contratos</h3>
          </div>
          <button className="btn ghost" onClick={() => onNavigate('contracts')}>
            Ver todos
          </button>
        </div>

        {recentContracts.length === 0 ? (
          <div className="dash-empty">
            <p>📄 Nenhum contrato</p>
            <p className="dash-metric-sub">Crie seu primeiro contrato e ele aparecerá aqui.</p>
          </div>
        ) : (
          <div className="dash-recent-list">
            {recentContracts.map((c) => (
              <div key={c.id} className="dash-recent-item">
                <p style={{ margin: 0, fontWeight: 700 }}>{c.titulo}</p>
                <p className="dash-recent-sub">{c.endereco}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
