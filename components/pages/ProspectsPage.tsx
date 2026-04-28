import React, { useState, useMemo } from 'react';
import type { Prospect, ViewMode } from '../../types';
import { Header } from '../common/Header';
import { Modal } from '../common/Modal';
import { CSVImportModal } from '../common/CSVImportModal';
import { exportToCSV } from '../../services/csvUtils';
import { PlusIcon, ImportIcon, ExportIcon, GridIcon, TableIcon } from '../icons';
import { nowISO } from '../../utils';

interface ProspectsPageProps {
  prospects: Prospect[];
  addProspect: (prospect: Omit<Prospect, 'id' | 'created_at' | 'updated_at'>) => void;
  updateProspect: (prospect: Prospect) => void;
  deleteProspect: (id: string) => void;
  convertToLead: (id: string) => void;
  batchAddProspects: (prospects: Omit<Prospect, 'id' | 'created_at' | 'updated_at'>[]) => void;
}

const ProspectCard: React.FC<{ prospect: Prospect, onEdit: (prospect: Prospect) => void, onDelete: (id: string) => void, onConvert: (id: string) => void }> = ({ prospect, onEdit, onDelete, onConvert }) => (
    <div className="bg-white dark:bg-dark-card p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow">
        <h3 className="font-bold text-lg text-sky-600 dark:text-sky-400">{prospect.company}</h3>
        <p className="text-sm text-slate-500">{prospect.website_url}</p>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <p><strong className="font-semibold">DR:</strong> {prospect.domain_ranking}</p>
            <p><strong className="font-semibold">Audit:</strong> {prospect.audit_score}%</p>
            <p><strong className="font-semibold">Clicks:</strong> {(prospect.seo_clicks || 0).toLocaleString()}</p>
        </div>
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-dark-border flex gap-2">
            <button onClick={() => onEdit(prospect)} className="text-xs bg-slate-200 dark:bg-slate-600 px-2 py-1 rounded hover:bg-slate-300 dark:hover:bg-slate-500">Edit</button>
            <button onClick={() => onDelete(prospect.id)} className="text-xs bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-2 py-1 rounded hover:bg-red-200 dark:hover:bg-red-800">Delete</button>
            <button onClick={() => onConvert(prospect.id)} className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-1 rounded hover:bg-green-200 dark:hover:bg-green-800 ml-auto">Convert to Lead</button>
        </div>
    </div>
);

const ProspectForm: React.FC<{ initialData?: Prospect | null, onSave: (data: any) => void, onCancel: () => void }> = ({ initialData, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        company: initialData?.company || '',
        website_url: initialData?.website_url || '',
        industry: initialData?.industry || '',
        contact_name: initialData?.contact_name || '',
        contact_email: initialData?.contact_email || '',
        seo_clicks: initialData?.seo_clicks || 0,
        domain_ranking: initialData?.domain_ranking || 0,
        audit_score: initialData?.audit_score || 0,
        competitors: initialData?.competitors?.join(', ') || '',
        is_highlighted: initialData?.is_highlighted || false,
    });

    // FIX: Refactored handler to be more type-safe. It now correctly distinguishes between checkbox inputs and other input types, preventing errors when accessing properties like `checked`.
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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
        const dataToSave = {
            ...formData,
            competitors: formData.competitors.split(',').map(c => c.trim()).filter(Boolean),
            seo_clicks: Number(formData.seo_clicks),
            domain_ranking: Number(formData.domain_ranking),
            audit_score: Number(formData.audit_score),
        };
        onSave(dataToSave);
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
                <input type="number" name="audit_score" value={formData.audit_score} onChange={handleChange} placeholder="Audit Score (%)" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" />
            </div>
            <textarea name="competitors" value={formData.competitors} onChange={handleChange} placeholder="Competitors (comma-separated)" className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-700 dark:border-slate-600" />
            <div className="flex items-center">
                <input type="checkbox" name="is_highlighted" checked={formData.is_highlighted} onChange={handleChange} className="h-4 w-4 rounded" />
                <label className="ml-2">Highlight Prospect</label>
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded bg-sky-500 text-white hover:bg-sky-600">Save Prospect</button>
            </div>
        </form>
    );
};

export const ProspectsPage: React.FC<ProspectsPageProps> = ({ prospects, addProspect, updateProspect, deleteProspect, convertToLead, batchAddProspects }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingProspect, setEditingProspect] = useState<Prospect | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProspects = useMemo(() => {
    return prospects.filter(p => 
        p.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.website_url.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [prospects, searchQuery]);

  const openAddModal = () => {
    setEditingProspect(null);
    setIsFormModalOpen(true);
  };
  
  const openEditModal = (prospect: Prospect) => {
    setEditingProspect(prospect);
    setIsFormModalOpen(true);
  };

  const handleSave = (data: Omit<Prospect, 'id' | 'created_at' | 'updated_at'>) => {
    if (editingProspect) {
      // FIX: Use nowISO() to satisfy the ISODateString type for updated_at.
      updateProspect({ ...editingProspect, ...data, updated_at: nowISO() });
    } else {
      addProspect(data);
    }
    setIsFormModalOpen(false);
    setEditingProspect(null);
  };
  
  const handleDelete = (id: string) => {
    if(window.confirm('Are you sure you want to delete this prospect?')) {
        deleteProspect(id);
    }
  };

  const handleConvertToLead = (id: string) => {
     if(window.confirm('Are you sure you want to convert this prospect to a lead? This action cannot be undone.')) {
        convertToLead(id);
    }
  }

  return (
    <div className="p-8">
      <Header title="Prospects">
        <button onClick={openAddModal} className="flex items-center gap-2 bg-sky-500 text-white px-4 py-2 rounded-lg hover:bg-sky-600 transition-colors shadow">
            <PlusIcon className="w-5 h-5" /> Add Prospect
        </button>
        <button onClick={() => setIsImportModalOpen(true)} className="flex items-center gap-2 bg-slate-600 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors shadow">
            <ImportIcon className="w-5 h-5" /> Import
        </button>
        <button onClick={() => exportToCSV(filteredProspects, 'prospects')} className="flex items-center gap-2 bg-slate-600 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors shadow">
            <ExportIcon className="w-5 h-5" /> Export
        </button>
      </Header>
      
      <div className="mb-4 flex justify-between items-center">
        <input 
            type="text" 
            placeholder="Search by company or website..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full md:w-1/3 p-2 border rounded bg-white dark:bg-dark-card dark:border-slate-600"
        />
        <div className="flex items-center gap-2">
            <button onClick={() => setViewMode('grid')} className={`p-2 rounded ${viewMode === 'grid' ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-dark-border'}`}><GridIcon className="w-5 h-5"/></button>
            <button onClick={() => setViewMode('table')} className={`p-2 rounded ${viewMode === 'table' ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-dark-border'}`}><TableIcon className="w-5 h-5"/></button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProspects.map(prospect => 
            <ProspectCard key={prospect.id} prospect={prospect} onEdit={openEditModal} onDelete={handleDelete} onConvert={handleConvertToLead} />
          )}
        </div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-dark-card rounded-lg shadow-md">
           <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-dark-border">
                  <tr>
                      <th className="p-3">Company</th>
                      <th className="p-3">Domain Ranking</th>
                      <th className="p-3">Audit Score</th>
                      <th className="p-3">SEO Clicks</th>
                      <th className="p-3">Actions</th>
                  </tr>
              </thead>
              <tbody>
                  {filteredProspects.map(prospect => (
                      <tr key={prospect.id} className="border-b border-slate-200 dark:border-dark-border hover:bg-slate-50 dark:hover:bg-slate-800">
                          <td className="p-3 font-semibold text-sky-600 dark:text-sky-400">{prospect.company}</td>
                          <td className="p-3">{prospect.domain_ranking}</td>
                          <td className="p-3">{prospect.audit_score}%</td>
                          <td className="p-3">{(prospect.seo_clicks || 0).toLocaleString()}</td>
                          <td className="p-3 flex gap-2">
                            <button onClick={() => openEditModal(prospect)} className="text-xs bg-slate-200 dark:bg-slate-600 px-2 py-1 rounded hover:bg-slate-300 dark:hover:bg-slate-500">Edit</button>
                            <button onClick={() => handleDelete(prospect.id)} className="text-xs bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-2 py-1 rounded hover:bg-red-200 dark:hover:bg-red-800">Delete</button>
                            <button onClick={() => handleConvertToLead(prospect.id)} className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-1 rounded hover:bg-green-200 dark:hover:bg-green-800">Convert</button>
                          </td>
                      </tr>
                  ))}
              </tbody>
           </table>
        </div>
      )}
      
      {filteredProspects.length === 0 && <p className="text-center mt-8 text-slate-500">No prospects found.</p>}

      <Modal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} title={editingProspect ? 'Edit Prospect' : 'Add Prospect'}>
        <ProspectForm initialData={editingProspect} onSave={handleSave} onCancel={() => setIsFormModalOpen(false)} />
      </Modal>

      <CSVImportModal 
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={batchAddProspects}
        targetFields={['company', 'website_url', 'industry', 'contact_name', 'contact_email', 'seo_clicks', 'domain_ranking', 'audit_score', 'competitors']}
      />

    </div>
  );
};