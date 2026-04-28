import React, { useState, useEffect } from 'react';
import type { Client, SEOCampaign } from '../../types';
import { Modal } from './Modal';
import { PlusIcon, TrashIcon } from 'lucide-react';
import { nowISO } from '../../utils';

interface SEOCampaignsModalProps {
  client: Client;
  isOpen: boolean;
  onClose: () => void;
  updateClient: (updated: Client) => void;
}

export const SEOCampaignsModal: React.FC<SEOCampaignsModalProps> = ({ client, isOpen, onClose, updateClient }) => {
  const [campaigns, setCampaigns] = useState<SEOCampaign[]>(client.campaigns || []);
  const [isAdding, setIsAdding] = useState(false);
  const [newCampaign, setNewCampaign] = useState<Partial<SEOCampaign>>({
    name: '',
    target_keywords: [],
    monthly_budget: 0,
    status: 'active',
    start_date: new Date().toISOString().split('T')[0] as any,
  });

  useEffect(() => {
    setCampaigns(client.campaigns || []);
  }, [client]);

  const handleSaveAppLevel = (updatedCampaigns: SEOCampaign[]) => {
      setCampaigns(updatedCampaigns);
      updateClient({ ...client, campaigns: updatedCampaigns });
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        const res = await fetch('/api/campaigns', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...newCampaign, client_id: client.id })
        });
        const created = await res.json();
        const updatedCampaigns = [...campaigns, created];
        handleSaveAppLevel(updatedCampaigns);
        setIsAdding(false);
        setNewCampaign({
            name: '',
            target_keywords: [],
            monthly_budget: 0,
            status: 'active',
            start_date: new Date().toISOString().split('T')[0] as any,
        });
    } catch (e) {
        console.error("Failed to add campaign", e);
    }
  };

  const handleDelete = async (campaignId: string) => {
      try {
          await fetch(`/api/campaigns/${campaignId}`, { method: 'DELETE' });
          const updatedCampaigns = campaigns.filter(c => c.id !== campaignId);
          handleSaveAppLevel(updatedCampaigns);
      } catch (e) {
          console.error("Failed to delete campaign", e);
      }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`SEO Campaigns - ${client.company}`}>
      <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800 p-3 rounded">
             <h3 className="font-semibold text-slate-700 dark:text-slate-300">Campaigns</h3>
             <button onClick={() => setIsAdding(true)} className="flex items-center gap-1 text-sm bg-sky-500 text-white px-2 py-1 rounded hover:bg-sky-600">
                 <PlusIcon className="w-4 h-4"/> Add
             </button>
          </div>
          
          {isAdding && (
              <form onSubmit={handleAddSubmit} className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 space-y-3">
                  <input required placeholder="Campaign Name" className="w-full p-2 rounded border dark:bg-slate-700 dark:border-slate-600"
                    value={newCampaign.name} onChange={e => setNewCampaign({...newCampaign, name: e.target.value})}
                  />
                  <input required placeholder="Target Keywords (comma separated)" className="w-full p-2 rounded border dark:bg-slate-700 dark:border-slate-600"
                    value={newCampaign.target_keywords?.join(', ')} onChange={e => setNewCampaign({...newCampaign, target_keywords: e.target.value.split(',').map(s => s.trim())})}
                  />
                  <div className="grid grid-cols-2 gap-3">
                      <input type="number" required placeholder="Monthly Budget" className="w-full p-2 rounded border dark:bg-slate-700 dark:border-slate-600"
                        value={newCampaign.monthly_budget} onChange={e => setNewCampaign({...newCampaign, monthly_budget: Number(e.target.value)})}
                      />
                      <select className="w-full p-2 rounded border dark:bg-slate-700 dark:border-slate-600"
                        value={newCampaign.status} onChange={e => setNewCampaign({...newCampaign, status: e.target.value as any})}
                      >
                          <option value="active">Active</option>
                          <option value="paused">Paused</option>
                          <option value="completed">Completed</option>
                      </select>
                  </div>
                  <div className="flex justify-end gap-2">
                       <button type="button" onClick={() => setIsAdding(false)} className="text-sm px-3 py-1 bg-slate-200 dark:bg-slate-600 rounded">Cancel</button>
                       <button type="submit" className="text-sm px-3 py-1 bg-sky-500 text-white rounded hover:bg-sky-600">Save</button>
                  </div>
              </form>
          )}

          {campaigns.length === 0 && !isAdding && (
              <p className="text-center text-slate-500 mt-4">No SEO campaigns associated with this client.</p>
          )}

          <div className="space-y-3">
              {campaigns.map(camp => (
                  <div key={camp.id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 bg-white dark:bg-dark-card flex justify-between items-start">
                      <div>
                          <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-slate-800 dark:text-slate-200">{camp.name}</h4>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${camp.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}`}>
                                  {camp.status}
                              </span>
                          </div>
                          <p className="text-sm text-slate-500 mt-1">Keywords: {camp.target_keywords?.join(', ')}</p>
                          <p className="text-sm text-slate-500">Budget: ${camp.monthly_budget} / month</p>
                      </div>
                      <button onClick={() => handleDelete(camp.id)} className="text-red-500 hover:text-red-700 p-1">
                          <TrashIcon className="w-4 h-4"/>
                      </button>
                  </div>
              ))}
          </div>
      </div>
    </Modal>
  );
};
