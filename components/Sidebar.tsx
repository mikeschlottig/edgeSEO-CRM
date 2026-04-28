
import React from 'react';
import type { Page } from '../types';
import { DashboardIcon, ProspectsIcon, LeadsIcon, ClientsIcon, SunIcon, MoonIcon } from './icons';
import { ListIcon, DatabaseIcon } from 'lucide-react';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
  <li>
    <a
      href="#"
      onClick={(e) => { e.preventDefault(); onClick(); }}
      className={`flex items-center p-3 rounded-lg transition-colors text-lg ${
        isActive
          ? 'bg-sky-500 text-white shadow-md'
          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
      }`}
    >
      {icon}
      <span className="ml-3">{label}</span>
    </a>
  </li>
);

export const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, isDarkMode, toggleDarkMode }) => {
  return (
    <aside className="w-64 bg-white dark:bg-dark-card h-screen p-4 flex flex-col shadow-lg fixed">
      <div className="text-2xl font-bold text-sky-500 mb-8 p-3">
        Edge SEO CRM
      </div>
      <nav className="flex-grow overflow-y-auto">
        <ul className="space-y-3">
          <NavItem
            icon={<DashboardIcon className="w-6 h-6" />}
            label="Dashboard"
            isActive={activePage === 'dashboard'}
            onClick={() => setActivePage('dashboard')}
          />
          <NavItem
            icon={<ProspectsIcon className="w-6 h-6" />}
            label="Prospects"
            isActive={activePage === 'prospects'}
            onClick={() => setActivePage('prospects')}
          />
          <NavItem
            icon={<LeadsIcon className="w-6 h-6" />}
            label="Leads"
            isActive={activePage === 'leads'}
            onClick={() => setActivePage('leads')}
          />
          <NavItem
            icon={<ClientsIcon className="w-6 h-6" />}
            label="Clients"
            isActive={activePage === 'clients'}
            onClick={() => setActivePage('clients')}
          />
          <div className="pt-4 pb-2">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3">Data</div>
          </div>
          <NavItem
            icon={<ListIcon className="w-6 h-6" />}
            label="Directory Listings"
            isActive={activePage === 'directoryListings'}
            onClick={() => setActivePage('directoryListings')}
          />
          <NavItem
            icon={<DatabaseIcon className="w-6 h-6" />}
            label="Data Normalization"
            isActive={activePage === 'dataNormalization'}
            onClick={() => setActivePage('dataNormalization')}
          />
        </ul>
      </nav>
      <div className="mt-auto">
        <button
          onClick={toggleDarkMode}
          className="w-full flex items-center justify-center p-3 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          {isDarkMode ? <SunIcon className="w-6 h-6" /> : <MoonIcon className="w-6 h-6" />}
          <span className="ml-3">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>
    </aside>
  );
};
