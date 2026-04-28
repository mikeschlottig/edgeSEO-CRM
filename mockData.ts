import type { Prospect, Lead, Client, Task } from './types';
import { LeadStatus, ClientStatus, TaskStatus } from './types';

// NOTE: This mock data now represents raw data before it's processed by factories.
// IDs and timestamps will be added by the factories in App.tsx.

export const mockProspects: Omit<Prospect, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    company: 'Innovate Digital',
    website_url: 'innovatedigital.com',
    industry: 'Marketing',
    contact_name: 'Alice Johnson',
    contact_email: 'alice@innovatedigital.com',
    seo_clicks: 12000,
    domain_ranking: 65,
    is_highlighted: true,
    competitors: ['Digital Growth Inc', 'Marketing Pros'],
    audit_score: 85,
  },
  {
    company: 'Tech Solutions Ltd.',
    website_url: 'techsolutions.io',
    industry: 'SaaS',
    contact_name: 'Bob Williams',
    contact_email: 'bob@techsolutions.io',
    seo_clicks: 8500,
    domain_ranking: 58,
    is_highlighted: false,
    competitors: ['SaaSify', 'CloudNet'],
    audit_score: 72,
  },
];

export const mockLeads: Omit<Lead, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    prospect_id: 'prospect-3', // Note: This will be a dangling ref in mock data
    company: 'E-commerce Experts',
    website_url: 'ecomexperts.co',
    industry: 'Retail',
    contact_name: 'Charlie Brown',
    contact_email: 'charlie@ecomexperts.co',
    seo_clicks: 25000,
    domain_ranking: 72,
    is_highlighted: true,
    competitors: ['Shopify Gurus', 'Online Retailers'],
    status: LeadStatus.NEGOTIATING,
    tasks: [] // Tasks can be added via the app logic
  },
   {
    prospect_id: 'prospect-4',
    company: 'Health & Wellness Co',
    website_url: 'healthco.com',
    industry: 'Healthcare',
    contact_name: 'Diana Prince',
    contact_email: 'diana@healthco.com',
    seo_clicks: 18000,
    domain_ranking: 68,
    is_highlighted: false,
    competitors: ['Wellness Hub', 'FitLife'],
    status: LeadStatus.CONTACTED,
    tasks: []
  },
];

export const mockClients: Omit<Client, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    lead_id: 'lead-3',
    company: 'Global Finance',
    website_url: 'globalfinance.com',
    industry: 'Finance',
    contact_name: 'Ethan Hunt',
    contact_email: 'ethan@globalfinance.com',
    seo_clicks: 50000,
    domain_ranking: 85,
    is_highlighted: true,
    competitors: ['MoneyCorp', 'Finance World'],
    status: ClientStatus.ACTIVE,
    contract_value: 5000,
    start_date: new Date(new Date().setMonth(new Date().getMonth() - 2)).toISOString() as any,
  },
  {
    lead_id: 'lead-4',
    company: 'Travel Ventures',
    website_url: 'travelventures.net',
    industry: 'Tourism',
    contact_name: 'Fiona Glenanne',
    contact_email: 'fiona@travelventures.net',
    seo_clicks: 35000,
    domain_ranking: 78,
    is_highlighted: false,
    competitors: ['ExploreMore', 'GoWorld'],
    status: ClientStatus.ACTIVE,
    contract_value: 7500,
    start_date: new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString() as any,
  },
   {
    lead_id: 'lead-5',
    company: 'Real Estate Kings',
    website_url: 'realestatekings.com',
    industry: 'Real Estate',
    contact_name: 'George Constanza',
    contact_email: 'george@rekings.com',
    seo_clicks: 42000,
    domain_ranking: 81,
    is_highlighted: false,
    competitors: ['Property Pros', 'HomeFinders'],
    status: ClientStatus.PAUSED,
    contract_value: 4000,
    start_date: new Date(new Date().setMonth(new Date().getMonth() - 4)).toISOString() as any,
  }
];
