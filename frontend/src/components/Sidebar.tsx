import { Page } from '../ShellApp';

type Props = {
  activePage: Page;
  onSelect: (page: Page) => void;
};

const Sidebar = ({ activePage, onSelect }: Props) => {
  return (
    <aside className="sidebar">
      <div className="logo">Imobi Contract</div>
      <div className="nav">
        <button
          className={activePage === 'dashboard' ? 'active' : ''}
          onClick={() => onSelect('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={activePage === 'contracts' ? 'active' : ''}
          onClick={() => onSelect('contracts')}
        >
          Contratos
        </button>
        <button
          className={activePage === 'notifications' ? 'active' : ''}
          onClick={() => onSelect('notifications')}
        >
          Notificações
        </button>
        <button
          className={activePage === 'inspections' ? 'active' : ''}
          onClick={() => onSelect('inspections')}
        >
          Vistorias
        </button>
        <button
          className={activePage === 'mentor' ? 'active' : ''}
          onClick={() => onSelect('mentor')}
        >
          Mentor Jurídico
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
