
import React from 'react';
import type { Prospect, Lead, Client } from '../types';
import { Header } from './common/Header';
import { ClientChart } from './common/ClientChart';
import { ProspectsIcon, LeadsIcon, ClientsIcon } from './icons';

interface DashboardProps {
  prospects: Prospect[];
  leads: Lead[];
  clients: Client[];
}

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode }> = ({ title, value, icon }) => (
  <div className="bg-white dark:bg-dark-card p-6 rounded-lg shadow-md flex items-center">
    <div className="p-3 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-500 mr-4">
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
      <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
    </div>
  </div>
);

export const Dashboard: React.FC<DashboardProps> = ({ prospects, leads, clients }) => {
  const totalContractValue = clients.reduce((sum, client) => sum + client.contract_value, 0);

  return (
    <div className="p-8">
      <Header title="Dashboard" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Prospects" value={prospects.length} icon={<ProspectsIcon className="w-8 h-8" />} />
        <StatCard title="Active Leads" value={leads.length} icon={<LeadsIcon className="w-8 h-8" />} />
        <StatCard title="Total Clients" value={clients.length} icon={<ClientsIcon className="w-8 h-8" />} />
      </div>
       <div className="grid grid-cols-1 gap-6">
        <ClientChart clients={clients} />
      </div>
    </div>
  );
};
