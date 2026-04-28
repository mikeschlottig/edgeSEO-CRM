import React, { useState, useMemo } from 'react';
import type { Client, ViewMode } from '../../types';
import { ClientStatus } from '../../types';
import { Header } from '../common/Header';
import { Modal } from '../common/Modal';
import { exportToCSV } from '../../services/csvUtils';
import { ExportIcon, GridIcon, TableIcon, PlusIcon } from '../icons';
import { nowISO } from '../../utils';
import { SEOCampaignsModal } from '../common/SEOCampaignsModal';

interface ClientsPageProps {
  clients: Client[];
  addClient: (client: Omit<Client, keyof import('../../types').BaseEntity>) => void;
  updateClient: (client: Client) => void;
  deleteClient: (id: string) => void;
}

const statusColors: Record<ClientStatus, string> = {
    [ClientStatus.ACTIVE]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    [ClientStatus.PAUSED]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    [ClientStatus.CHURNED]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

const ClientCard: React.FC<{ client: Client; onEdit: (client: Client) => void; onDelete: (id: string) => void; onManageCampaigns: (client: Client) => void; }> = ({ client, onEdit, onDelete, onManageCampaigns }) => (
    <div className="bg-white dark:bg-dark-card p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
        <div className="flex justify-between items-start">
            <div>
                <h3 className="font-bold text-lg text-sky-600 dark:text-sky-400">{client.company}</h3>
                <p className="text-sm text-slate-500 truncate max-w-[200px]">{client.website_url}</p>
            </div>
            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${statusColors[client.status]}`}>{client.status}</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <p><strong className="font-semibold">Contract:</strong> ${(client.contract_value || 0).toLocaleString()}</p>
            <p><strong className="font-semibold">Start:</strong> {client.start_date ? new Date(client.start_date).toLocaleDateString() : 'N/A'}</p>
        </div>
        <div className="mt-3 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">
                {(client.campaigns?.length || 0)} Campaigns
            </span>
        </div>
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-dark-border flex flex-wrap gap-2">
            <button onClick={() => onManageCampaigns(client)} className="text-xs bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 px-2 py-1 rounded hover:bg-sky-200 dark:hover:bg-sky-800 transition-colors">Campaigns</button>
            <button onClick={() => onEdit(client)} className="text-xs bg-slate-200 dark:bg-slate-600 px-2 py-1 rounded hover:bg-slate-300 dark:hover:bg-slate-500 transition-colors">Edit</button>
            <button onClick={() => onDelete(client.id)} className="text-xs bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-2 py-1 rounded hover:bg-red-200 dark:hover:bg-red-800 transition-colors ml-auto">Delete</button>
        </div>
    </div>
);

const ClientForm: React.FC<{ initialData?: Partial<Client>; onSave: (data: Partial<Client>) => void; onCancel: () => void }> = ({ initialData = {}, onSave, onCancel }) => {
    const defaultData = {
        company: '',
        website_url: '',
        industry: '',
        contact_name: '',
        contact_email: '',
        seo_clicks: 0,
        domain_ranking: 0,
        is_highlighted: false,
        competitors: '',
        lead_id: '',
        contract_value: 0,
        status: ClientStatus.ACTIVE,
        start_date: new Date().toISOString().split('T')[0],
    };
    
    const [formData, setFormData] = useState({
        ...defaultData,
        ...initialData,
        competitors: Array.isArray(initialData.competitors) ? initialData.competitors.join(', ') : (initialData.competitors || ''),
        start_date: (initialData.start_date ? initialData.start_date.split('T')[0] : defaultData.start_date)
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const target = e.target;
        const name = target.name;
        if (target instanceof HTMLInputElement && target.type === 'checkbox') {
            setFormData(prev => ({ ...prev, [name]: target.checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: target.value }));
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            ...formData,
            competitors: formData.competitors.split(',').map(c => c.trim()).filter(Boolean),
            seo_clicks: Number(formData.seo_clicks),
            domain_ranking: Number(formData.domain_ranking),
            contract_value: Number(formData.contract_value),
            start_date: new Date(formData.start_date).toISOString() as any,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="company" value={formData.company} onChange={handleChange} placeholder="Company Name" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" required />
                <input name="website_url" value={formData.website_url} onChange={handleChange} placeholder="Website URL" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" required />
                <input name="contact_name" value={formData.contact_name} onChange={handleChange} placeholder="Contact Name" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" required />
                <input type="email" name="contact_email" value={formData.contact_email} onChange={handleChange} placeholder="Contact Email" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" required />
                <input type="number" name="contract_value" value={formData.contract_value} onChange={handleChange} placeholder="Contract Value" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" />
                <input type="date" name="start_date" value={formData.start_date} onChange={handleChange} placeholder="Start Date" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" />
                <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600">
                    {Object.values(ClientStatus).map(status => <option key={status} value={status}>{status}</option>)}
                </select>
            </div>
             <div className="flex items-center">
                <input type="checkbox" name="is_highlighted" checked={formData.is_highlighted} onChange={handleChange} className="h-4 w-4 rounded" />
                <label className="ml-2">Highlight Client</label>
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded bg-sky-500 text-white hover:bg-sky-600">Save Client</button>
            </div>
        </form>
    );
};

export const ClientsPage: React.FC<ClientsPageProps> = ({ clients, addClient, updateClient, deleteClient }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  
  const [campaignModalClient, setCampaignModalClient] = useState<Client | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ClientStatus | 'all'>('all');

  const filteredClients = useMemo(() => {
    return clients.filter(c => 
        (statusFilter === 'all' || c.status === statusFilter) &&
        (c.company.toLowerCase().includes(searchQuery.toLowerCase()))
    ).sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [clients, searchQuery, statusFilter]);

  const openCreateModal = () => {
    setEditingClient(null);
    setIsFormModalOpen(true);
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setIsFormModalOpen(true);
  };

  const handleSave = (data: Partial<Client>) => {
    if (editingClient) {
      updateClient({ ...editingClient, ...data, updated_at: nowISO() } as Client);
    } else {
      addClient({ ...data } as Omit<Client, keyof import('../../types').BaseEntity>);
    }
    setIsFormModalOpen(false);
    setEditingClient(null);
  };
  
  const handleDelete = (id: string) => {
    if(window.confirm('Are you sure you want to delete this client?')) {
        deleteClient(id);
    }
  };

  return (
    <div className="p-8">
      <Header title="Clients">
        <div className="flex gap-2">
            <button onClick={() => exportToCSV(filteredClients, 'clients')} className="flex items-center gap-2 bg-slate-500 text-white px-4 py-2 rounded-lg hover:bg-slate-600 transition-colors shadow">
                <ExportIcon className="w-5 h-5" /> Export
            </button>
            <button onClick={openCreateModal} className="flex items-center gap-2 bg-sky-500 text-white px-4 py-2 rounded-lg hover:bg-sky-600 transition-colors shadow">
                <PlusIcon className="w-5 h-5" /> New Client
            </button>
        </div>
      </Header>
      
      <div className="mb-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <input 
            type="text" 
            placeholder="Search by company..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full md:w-1/3 p-2 border rounded bg-white dark:bg-dark-card dark:border-slate-600"
        />
        <div className="flex items-center gap-4">
            <select 
                value={statusFilter} 
                onChange={e => setStatusFilter(e.target.value as ClientStatus | 'all')}
                className="p-2 border rounded bg-white dark:bg-dark-card dark:border-slate-600"
            >
                <option value="all">All Statuses</option>
                {Object.values(ClientStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <div className="flex items-center gap-2">
                <button onClick={() => setViewMode('grid')} className={`p-2 rounded ${viewMode === 'grid' ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-dark-border'}`}><GridIcon className="w-5 h-5"/></button>
                <button onClick={() => setViewMode('table')} className={`p-2 rounded ${viewMode === 'table' ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-dark-border'}`}><TableIcon className="w-5 h-5"/></button>
            </div>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredClients.map(client => 
            <ClientCard key={client.id} client={client} onEdit={openEditModal} onDelete={handleDelete} onManageCampaigns={setCampaignModalClient}/>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-dark-card rounded-lg shadow-md">
           <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-dark-border">
                  <tr>
                      <th className="p-3">Company</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Campaigns</th>
                      <th className="p-3">Contract Value</th>
                      <th className="p-3">Start Date</th>
                      <th className="p-3">Actions</th>
                  </tr>
              </thead>
              <tbody>
                  {filteredClients.map(client => (
                      <tr key={client.id} className="border-b border-slate-200 dark:border-dark-border hover:bg-slate-50 dark:hover:bg-slate-800">
                          <td className="p-3 font-semibold text-sky-600 dark:text-sky-400">{client.company}</td>
                           <td className="p-3">
                            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${statusColors[client.status]}`}>{client.status}</span>
                          </td>
                          <td className="p-3">{client.campaigns?.length || 0}</td>
                          <td className="p-3">${(client.contract_value || 0).toLocaleString()}</td>
                          <td className="p-3">{client.start_date ? new Date(client.start_date).toLocaleDateString() : 'N/A'}</td>
                          <td className="p-3 flex gap-2">
                            <button onClick={() => setCampaignModalClient(client)} className="text-xs bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 px-2 py-1 rounded hover:bg-sky-200 dark:hover:bg-sky-800">Campaigns</button>
                            <button onClick={() => openEditModal(client)} className="text-xs bg-slate-200 dark:bg-slate-600 px-2 py-1 rounded hover:bg-slate-300 dark:hover:bg-slate-500">Edit</button>
                            <button onClick={() => handleDelete(client.id)} className="text-xs bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-2 py-1 rounded hover:bg-red-200 dark:hover:bg-red-800">Delete</button>
                          </td>
                      </tr>
                  ))}
              </tbody>
           </table>
        </div>
      )}

      {filteredClients.length === 0 && <p className="text-center mt-8 text-slate-500">No clients found.</p>}

      <Modal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} title={editingClient ? "Edit Client" : "New Client"}>
        <ClientForm initialData={editingClient || undefined} onSave={handleSave} onCancel={() => setIsFormModalOpen(false)} />
      </Modal>

      {campaignModalClient && (
          <SEOCampaignsModal
             client={campaignModalClient}
             isOpen={!!campaignModalClient}
             onClose={() => setCampaignModalClient(null)}
             updateClient={updateClient}
          />
      )}
    </div>
  );
};
