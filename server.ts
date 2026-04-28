import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import { mockProspects, mockLeads, mockClients } from './mockData';
import { makeClient } from './factories';

// Simple in-memory "database" to fulfill REST API requirements
const db = {
  clients: mockClients.map(makeClient) as any[],
  campaigns: [] as any[],
  directoryListings: [] as any[],
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: '50mb' })); // Support large JSON files

  // --- REST API ENDPOINTS ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Clients API
  app.get('/api/clients', (req, res) => {
    res.json(db.clients);
  });

  app.post('/api/clients', (req, res) => {
    const newClient = { ...req.body, id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    db.clients.push(newClient);
    res.status(201).json(newClient);
  });

  app.put('/api/clients/:id', (req, res) => {
    const idx = db.clients.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    db.clients[idx] = { ...db.clients[idx], ...req.body, updated_at: new Date().toISOString() };
    res.json(db.clients[idx]);
  });

  app.delete('/api/clients/:id', (req, res) => {
    db.clients = db.clients.filter((c) => c.id !== req.params.id);
    res.status(204).send();
  });

  // Campaigns API
  app.get('/api/campaigns', (req, res) => {
    res.json(db.campaigns);
  });

  app.post('/api/campaigns', (req, res) => {
    const newCampaign = { ...req.body, id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    db.campaigns.push(newCampaign);
    // Optional: link it to the client
    const client = db.clients.find(c => c.id === newCampaign.client_id);
    if (client) {
      if (!client.campaigns) client.campaigns = [];
      client.campaigns.push(newCampaign);
    }
    res.status(201).json(newCampaign);
  });

  app.put('/api/campaigns/:id', (req, res) => {
    const idx = db.campaigns.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    db.campaigns[idx] = { ...db.campaigns[idx], ...req.body, updated_at: new Date().toISOString() };
    res.json(db.campaigns[idx]);
  });
  
  app.delete('/api/campaigns/:id', (req, res) => {
    db.campaigns = db.campaigns.filter((c) => c.id !== req.params.id);
    res.status(204).send();
  });

  // Data Imports & Directory Listings API
  app.get('/api/directory-listings', (req, res) => {
    res.json(db.directoryListings);
  });

  app.post('/api/directory-listings/import', (req, res) => {
    // Array of directory listings
    const { listings } = req.body;
    if (Array.isArray(listings)) {
      db.directoryListings.push(...listings);
      res.status(201).json({ message: `Imported ${listings.length} listings` });
    } else {
      res.status(400).json({ error: 'Invalid data format' });
    }
  });


  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Support client-side routing
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
