import { useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Contracts from './pages/Contracts';
import Notifications from './pages/Notifications';
import Inspections from './pages/Inspections';
import Mentor from './pages/Mentor';

export type Page = 'dashboard' | 'contracts' | 'notifications' | 'inspections' | 'mentor';

function App() {
  const [activePage, setActivePage] = useState<Page>('dashboard');

  return (
    <div className="app">
      <Sidebar activePage={activePage} onSelect={setActivePage} />
      <main className="content">
        {activePage === 'dashboard' && <Dashboard onNavigate={setActivePage} />}
        {activePage === 'contracts' && <Contracts />}
        {activePage === 'notifications' && <Notifications />}
        {activePage === 'inspections' && <Inspections />}
        {activePage === 'mentor' && <Mentor />}
      </main>
    </div>
  );
}

export default App;
