import { useEffect, useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Contracts from './pages/Contracts';
import Notifications from './pages/Notifications';
import Inspections from './pages/Inspections';
import Mentor from './pages/Mentor';
import { getSubscriptionStatus } from './lib/api';

export type Page = 'dashboard' | 'contracts' | 'notifications' | 'inspections' | 'mentor';

const ShellApp = () => {
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [subStatus, setSubStatus] = useState<{ loading: boolean; active?: boolean; planId?: string }>({
    loading: false,
  });

  useEffect(() => {
    const email = localStorage.getItem('imobi_email');
    if (!email) return;
    const load = async () => {
      setSubStatus((p) => ({ ...p, loading: true }));
      try {
        const result = await getSubscriptionStatus(email);
        setSubStatus({ loading: false, active: result.hasActiveSubscription, planId: result.planId });
      } catch (err) {
        setSubStatus((p) => ({ ...p, loading: false }));
      }
    };
    load();
  }, []);

  return (
    <div className="app">
      <Sidebar activePage={activePage} onSelect={setActivePage} />
      <main className="content">
        {!subStatus.loading && subStatus.active === false && (
          <div className="card" style={{ background: '#fff7ed', borderColor: '#fdba74', color: '#9a3412' }}>
            <strong>Assinatura não ativa.</strong>{' '}
            <span>
              Conclua o pagamento do plano para continuar usando sem limitações.{' '}
              <button
                className="btn ghost"
                style={{ marginLeft: 8 }}
                onClick={() => (window.location.href = '/')}
              >
                Assinar agora
              </button>
            </span>
          </div>
        )}
        {activePage === 'dashboard' && <Dashboard onNavigate={setActivePage} />}
        {activePage === 'contracts' && <Contracts />}
        {activePage === 'notifications' && <Notifications />}
        {activePage === 'inspections' && <Inspections />}
        {activePage === 'mentor' && <Mentor />}
      </main>
    </div>
  );
};

export default ShellApp;
