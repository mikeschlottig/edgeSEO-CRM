import React, { useState, useMemo } from 'react';
import type { Lead, ViewMode, Task } from '../../types';
import { LeadStatus } from '../../types';
import { Header } from '../common/Header';
import { Modal } from '../common/Modal';
import { TaskManagementModal } from '../common/TaskManagementModal';
import { exportToCSV } from '../../services/csvUtils';
import { ExportIcon, GridIcon, TableIcon, TasksIcon } from '../icons';
import { nowISO } from '../../utils';

interface LeadsPageProps {
  leads: Lead[];
  updateLead: (lead: Lead) => void;
  deleteLead: (id: string) => void;
  convertToClient: (id: string) => void;
  addTask: (leadId: string, task: Omit<Task, 'id' | 'lead_id' | 'created_at' | 'updated_at'>) => void;
  updateTask: (leadId: string, task: Task) => void;
  deleteTask: (leadId: string, taskId: string) => void;
}

const statusColors: Record<LeadStatus, string> = {
    [LeadStatus.NEW]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    [LeadStatus.CONTACTED]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    [LeadStatus.NEGOTIATING]: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    [LeadStatus.WON]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    [LeadStatus.LOST]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

const LeadCard: React.FC<{ lead: Lead; onEdit: (lead: Lead) => void; onDelete: (id: string) => void; onConvert: (id: string) => void; onOpenTasks: (lead: Lead) => void; }> = ({ lead, onEdit, onDelete, onConvert, onOpenTasks }) => (
    <div className="bg-white dark:bg-dark-card p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow flex flex-col">
        <div className="flex justify-between items-start">
            <div>
                <h3 className="font-bold text-lg text-sky-600 dark:text-sky-400">{lead.company}</h3>
                <p className="text-sm text-slate-500">{lead.website_url}</p>
            </div>
            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${statusColors[lead.status]}`}>{lead.status}</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm flex-grow">
            <p><strong className="font-semibold">DR:</strong> {lead.domain_ranking}</p>
            <p><strong className="font-semibold">Clicks:</strong> {(lead.seo_clicks || 0).toLocaleString()}</p>
        </div>
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-dark-border flex items-center gap-2">
            <button onClick={() => onEdit(lead)} className="text-xs bg-slate-200 dark:bg-slate-600 px-2 py-1 rounded hover:bg-slate-300 dark:hover:bg-slate-500">Edit</button>
            <button onClick={() => onDelete(lead.id)} className="text-xs bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-2 py-1 rounded hover:bg-red-200 dark:hover:bg-red-800">Delete</button>
            <button onClick={() => onOpenTasks(lead)} className="text-xs flex items-center gap-1 bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded hover:bg-gray-300 dark:hover:bg-gray-500 ml-auto">
                <TasksIcon className="w-4 h-4" />
                <span>Tasks ({lead.tasks?.length || 0})</span>
            </button>
            {lead.status !== LeadStatus.WON && lead.status !== LeadStatus.LOST && (
                <button onClick={() => onConvert(lead.id)} className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-1 rounded hover:bg-green-200 dark:hover:bg-green-800">Convert</button>
            )}
        </div>
    </div>
);

const LeadForm: React.FC<{ initialData: Lead; onSave: (data: Partial<Lead>) => void; onCancel: () => void }> = ({ initialData, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        ...initialData,
        competitors: initialData.competitors.join(', ')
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
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="company" value={formData.company} onChange={handleChange} placeholder="Company Name" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" required />
                <input name="website_url" value={formData.website_url} onChange={handleChange} placeholder="Website URL" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" />
                <input name="industry" value={formData.industry} onChange={handleChange} placeholder="Industry" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" />
                <input name="contact_name" value={formData.contact_name} onChange={handleChange} placeholder="Contact Name" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" />
                <input type="email" name="contact_email" value={formData.contact_email} onChange={handleChange} placeholder="Contact Email" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" />
                <input type="number" name="seo_clicks" value={formData.seo_clicks} onChange={handleChange} placeholder="SEO Clicks" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" />
                <input type="number" name="domain_ranking" value={formData.domain_ranking} onChange={handleChange} placeholder="Domain Ranking" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" />
                <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600">
                    {Object.values(LeadStatus).map(status => <option key={status} value={status}>{status}</option>)}
                </select>
            </div>
            <textarea name="competitors" value={formData.competitors} onChange={handleChange} placeholder="Competitors (comma-separated)" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" />
            <div className="flex items-center">
                <input type="checkbox" name="is_highlighted" checked={formData.is_highlighted} onChange={handleChange} className="h-4 w-4 rounded" />
                <label className="ml-2">Highlight Lead</label>
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded bg-sky-500 text-white hover:bg-sky-600">Save Lead</button>
            </div>
        </form>
    );
};


export const LeadsPage: React.FC<LeadsPageProps> = ({ leads, updateLead, deleteLead, convertToClient, addTask, updateTask, deleteTask }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [selectedLeadForTasks, setSelectedLeadForTasks] = useState<Lead | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');

  const filteredLeads = useMemo(() => {
    return leads.filter(l => 
        (statusFilter === 'all' || l.status === statusFilter) &&
        (l.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
         l.website_url.toLowerCase().includes(searchQuery.toLowerCase()))
    ).sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [leads, searchQuery, statusFilter]);

  const openEditModal = (lead: Lead) => {
    setEditingLead(lead);
    setIsFormModalOpen(true);
  };

  const handleSave = (data: Partial<Lead>) => {
    if (editingLead) {
      // FIX: Use nowISO() to satisfy the ISODateString type for updated_at.
      updateLead({ ...editingLead, ...data, updated_at: nowISO() });
    }
    setIsFormModalOpen(false);
    setEditingLead(null);
  };
  
  const handleDelete = (id: string) => {
    if(window.confirm('Are you sure you want to delete this lead?')) {
        deleteLead(id);
    }
  };

  const handleConvertToClient = (id: string) => {
    if(window.confirm('Are you sure you want to convert this lead to a client? This action cannot be undone.')) {
        convertToClient(id);
    }
  };

  return (
    <div className="p-8">
      <Header title="Leads">
        <button onClick={() => exportToCSV(filteredLeads, 'leads')} className="flex items-center gap-2 bg-slate-600 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors shadow">
            <ExportIcon className="w-5 h-5" /> Export
        </button>
      </Header>
      
      <div className="mb-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <input 
            type="text" 
            placeholder="Search by company or website..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full md:w-1/3 p-2 border rounded bg-white dark:bg-dark-card dark:border-slate-600"
        />
        <div className="flex items-center gap-4">
            <select 
                value={statusFilter} 
                onChange={e => setStatusFilter(e.target.value as LeadStatus | 'all')}
                className="p-2 border rounded bg-white dark:bg-dark-card dark:border-slate-600"
            >
                <option value="all">All Statuses</option>
                {Object.values(LeadStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <div className="flex items-center gap-2">
                <button onClick={() => setViewMode('grid')} className={`p-2 rounded ${viewMode === 'grid' ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-dark-border'}`}><GridIcon className="w-5 h-5"/></button>
                <button onClick={() => setViewMode('table')} className={`p-2 rounded ${viewMode === 'table' ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-dark-border'}`}><TableIcon className="w-5 h-5"/></button>
            </div>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredLeads.map(lead => 
            <LeadCard key={lead.id} lead={lead} onEdit={openEditModal} onDelete={handleDelete} onConvert={handleConvertToClient} onOpenTasks={setSelectedLeadForTasks}/>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-dark-card rounded-lg shadow-md">
           <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-dark-border">
                  <tr>
                      <th className="p-3">Company</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Domain Ranking</th>
                      <th className="p-3">Contact</th>
                      <th className="p-3">Tasks</th>
                      <th className="p-3">Actions</th>
                  </tr>
              </thead>
              <tbody>
                  {filteredLeads.map(lead => (
                      <tr key={lead.id} className="border-b border-slate-200 dark:border-dark-border hover:bg-slate-50 dark:hover:bg-slate-800">
                          <td className="p-3 font-semibold text-sky-600 dark:text-sky-400">{lead.company}</td>
                          <td className="p-3">
                            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${statusColors[lead.status]}`}>{lead.status}</span>
                          </td>
                          <td className="p-3">{lead.domain_ranking}</td>
                          <td className="p-3">{lead.contact_name}</td>
                          <td className="p-3">
                             <button onClick={() => setSelectedLeadForTasks(lead)} className="text-xs flex items-center gap-1 bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded hover:bg-gray-300 dark:hover:bg-gray-500">
                                <TasksIcon className="w-4 h-4" />
                                <span>{lead.tasks?.length || 0}</span>
                            </button>
                          </td>
                          <td className="p-3 flex gap-2">
                            <button onClick={() => openEditModal(lead)} className="text-xs bg-slate-200 dark:bg-slate-600 px-2 py-1 rounded hover:bg-slate-300 dark:hover:bg-slate-500">Edit</button>
                            <button onClick={() => handleDelete(lead.id)} className="text-xs bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-2 py-1 rounded hover:bg-red-200 dark:hover:bg-red-800">Delete</button>
                            {lead.status !== LeadStatus.WON && lead.status !== LeadStatus.LOST && (
                              <button onClick={() => handleConvertToClient(lead.id)} className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-1 rounded hover:bg-green-200 dark:hover:bg-green-800">Convert</button>
                            )}
                          </td>
                      </tr>
                  ))}
              </tbody>
           </table>
        </div>
      )}
      
      {filteredLeads.length === 0 && <p className="text-center mt-8 text-slate-500">No leads found.</p>}

      {editingLead && (
        <Modal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} title="Edit Lead">
          <LeadForm initialData={editingLead} onSave={handleSave} onCancel={() => setIsFormModalOpen(false)} />
        </Modal>
      )}

      {selectedLeadForTasks && (
        <TaskManagementModal
          isOpen={!!selectedLeadForTasks}
          onClose={() => setSelectedLeadForTasks(null)}
          lead={selectedLeadForTasks}
          addTask={addTask}
          updateTask={updateTask}
          deleteTask={deleteTask}
        />
      )}
    </div>
  );
};