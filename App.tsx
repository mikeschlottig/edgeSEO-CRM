import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ProspectsPage } from './components/pages/ProspectsPage';
import { LeadsPage } from './components/pages/LeadsPage';
import { ClientsPage } from './components/pages/ClientsPage';
import { DirectoryListingsPage } from './components/pages/DirectoryListingsPage';
import { DataNormalizationPage } from './components/pages/DataNormalizationPage';
import type { Page, Prospect, Lead, Client, Task, BaseEntity, ISODateString, DirectoryListing } from './types';
import { LeadStatus, ClientStatus } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { mockProspects, mockLeads, mockClients } from './mockData';
import { makeProspect, makeLead, makeClient, makeTask } from './factories';
import { nowISO } from './utils';


const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [isDarkMode, setIsDarkMode] = useLocalStorage<boolean>('darkMode', false);

  const [prospects, setProspects] = useLocalStorage<Prospect[]>('prospects', []);
  const [leads, setLeads] = useLocalStorage<Lead[]>('leads', []);
  const [clients, setClients] = useLocalStorage<Client[]>('clients', []);
  const [directoryListings, setDirectoryListings] = useLocalStorage<DirectoryListing[]>('directoryListings', []);
  
  // --- Robust Seeding ---
  const didSeedRef = useRef(false);
  useEffect(() => {
    if (didSeedRef.current) return;
    didSeedRef.current = true;
    try {
      if (prospects.length === 0 && leads.length === 0 && clients.length === 0) {
        setProspects(mockProspects.map(makeProspect));
        setLeads(mockLeads.map(makeLead));
        setClients(mockClients.map(makeClient));
      }
    } catch {
      // Ignore seeding on environments without storage access
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- SSR-Safe Dark Mode Effect ---
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(v => !v);

  // --- Generic Update/Delete Operations ---
  const updateItem = useCallback(<T extends BaseEntity>(setter: React.Dispatch<React.SetStateAction<T[]>>) => 
    (updatedItem: T) => {
      setter(prev => prev.map(item => item.id === updatedItem.id ? { ...updatedItem, updated_at: nowISO() } : item));
    }, []);
  
  const deleteItem = useCallback(<T extends BaseEntity>(setter: React.Dispatch<React.SetStateAction<T[]>>) => 
    (id: string) => {
      setter(prev => prev.filter(item => item.id !== id));
    }, []);

  // --- Memoized CRUD Callbacks for Props ---
  const addProspect = useCallback((prospectData: Omit<Prospect, keyof BaseEntity>) => {
    setProspects(prev => [makeProspect(prospectData), ...prev]);
  }, [setProspects]);
  const updateProspect = useCallback(updateItem<Prospect>(setProspects), [setProspects, updateItem]);
  const deleteProspect = useCallback(deleteItem<Prospect>(setProspects), [setProspects, deleteItem]);
  
  const updateLead = useCallback(updateItem<Lead>(setLeads), [setLeads, updateItem]);
  const deleteLead = useCallback(deleteItem<Lead>(setLeads), [setLeads, deleteItem]);

  const updateClient = useCallback(updateItem<Client>(setClients), [setClients, updateItem]);
  const deleteClient = useCallback(deleteItem<Client>(setClients), [setClients, deleteItem]);

  const batchAddProspects = useCallback((newProspects: Omit<Prospect, keyof BaseEntity>[]) => {
      const prospectsToAdd = newProspects.map(p => makeProspect({ ...p, is_highlighted: p.is_highlighted ?? false }));
      setProspects(prev => [...prospectsToAdd, ...prev]);
  }, [setProspects]);

  const batchAddDirectoryListings = useCallback((newListings: Omit<DirectoryListing, keyof BaseEntity>[]) => {
      const formattedListings = newListings.map(d => ({
         ...d,
         id: crypto.randomUUID(),
         created_at: nowISO(),
         updated_at: nowISO()
      }));
      setDirectoryListings(prev => [...formattedListings, ...prev]);
  }, [setDirectoryListings]);


  // --- Robust Task CRUD (updates parent lead) ---
  const addTaskToLead = useCallback((leadId: string, taskData: Omit<Task, keyof BaseEntity | 'lead_id'>) => {
    const newTask = makeTask({ ...taskData, lead_id: leadId });
    setLeads(prev => prev.map(lead =>
        lead.id === leadId
        ? { ...lead, tasks: [...(lead.tasks || []), newTask], updated_at: nowISO() }
        : lead
    ));
  }, [setLeads]);

  const updateTaskInLead = useCallback((leadId: string, updatedTask: Task) => {
    setLeads(prev => prev.map(lead =>
        lead.id === leadId
        ? { ...lead,
            tasks: (lead.tasks || []).map(task =>
            task.id === updatedTask.id ? { ...updatedTask, updated_at: nowISO() } : task
            ),
            updated_at: nowISO() }
        : lead
    ));
  }, [setLeads]);

  const deleteTaskFromLead = useCallback((leadId: string, taskId: string) => {
    setLeads(prev => prev.map(lead =>
        lead.id === leadId
        ? { ...lead,
            tasks: (lead.tasks || []).filter(task => task.id !== taskId),
            updated_at: nowISO() }
        : lead
    ));
  }, [setLeads]);

  // --- Robust Conversion Logic ---
  const convertToLead = useCallback((prospectId: string) => {
      const prospect = prospects.find(p => p.id === prospectId);
      if (prospect) {
          const { audit_score, ...rest } = prospect;
          const newLead = makeLead({
              ...rest,
              prospect_id: prospect.id,
              status: LeadStatus.NEW,
          });
          setLeads(prev => [newLead, ...prev]);
          setProspects(prev => prev.filter(p => p.id !== prospectId));
      }
  }, [prospects, setLeads, setProspects]);
  
  const convertToClient = useCallback((leadId: string) => {
      const lead = leads.find(l => l.id === leadId);
      if (lead) {
          const { prospect_id, tasks, ...rest } = lead;
          const newClient = makeClient({
              ...rest,
              lead_id: lead.id,
              status: ClientStatus.ACTIVE,
              contract_value: 0, 
              start_date: nowISO(),
          });
          setClients(prev => [newClient, ...prev]);
          updateLead({...lead, status: LeadStatus.WON});
      }
  }, [leads, setClients, updateLead]);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard prospects={prospects} leads={leads} clients={clients} />;
      case 'prospects':
        return <ProspectsPage 
                    prospects={prospects} 
                    addProspect={addProspect}
                    updateProspect={updateProspect}
                    deleteProspect={deleteProspect}
                    convertToLead={convertToLead}
                    batchAddProspects={batchAddProspects}
                />;
      case 'leads':
        return <LeadsPage 
                    leads={leads}
                    updateLead={updateLead}
                    deleteLead={deleteLead}
                    convertToClient={convertToClient}
                    addTask={addTaskToLead}
                    updateTask={updateTaskInLead}
                    deleteTask={deleteTaskFromLead}
                />;
      case 'clients':
        return <ClientsPage 
                    clients={clients}
                    updateClient={updateClient}
                    deleteClient={deleteClient}
               />;
      case 'directoryListings':
        return <DirectoryListingsPage 
                    listings={directoryListings}
               />;
      case 'dataNormalization':
        return <DataNormalizationPage 
                    directoryListings={directoryListings}
                    onImportListings={batchAddDirectoryListings}
               />;
      default:
        return <Dashboard prospects={prospects} leads={leads} clients={clients}/>;
    }
  };

  return (
    <div className="flex h-screen">
      <Sidebar activePage={activePage} setActivePage={setActivePage} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      <main className="flex-1 overflow-y-auto bg-slate-100 dark:bg-dark-bg lg:ml-64">
        {renderPage()}
      </main>
    </div>
  );
};

export default App;
