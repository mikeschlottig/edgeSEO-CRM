// Branded type for stricter ISO date strings
export type ISODateString = string & { __brand: 'ISODateString' };

export interface BaseEntity {
  id: string;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export enum LeadStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  NEGOTIATING = 'negotiating',
  WON = 'won',
  LOST = 'lost',
}

export enum ClientStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  CHURNED = 'churned',
}

// Machine-friendly enum values
export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

// UI mapping for human-readable labels
export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  [TaskStatus.TODO]: 'To Do',
  [TaskStatus.IN_PROGRESS]: 'In Progress',
  [TaskStatus.COMPLETED]: 'Completed',
};


export interface BaseContact extends BaseEntity {
  company: string;
  website_url: string;
  industry: string;
  contact_name: string;
  contact_email: string;
  seo_clicks: number;
  domain_ranking: number;
  is_highlighted: boolean;
  competitors: string[];
}

export interface Prospect extends BaseContact {
  audit_score: number;
}

export interface Task extends BaseEntity {
  lead_id: string;
  title: string;
  due_date: ISODateString;
  status: TaskStatus;
}

export interface Lead extends BaseContact {
  prospect_id?: string; // Made optional for flexibility
  status: LeadStatus;
  tasks?: Task[];
}

export interface SEOCampaign extends BaseEntity {
  client_id: string;
  name: string;
  target_keywords: string[];
  monthly_budget: number;
  status: 'active' | 'paused' | 'completed';
  start_date: ISODateString;
}

export interface Client extends BaseContact {
  lead_id: string;
  status: ClientStatus;
  contract_value: number;
  start_date: ISODateString;
  campaigns?: SEOCampaign[];
}

export interface DirectoryListing extends BaseEntity {
  search_term?: string;
  position?: number;
  url?: string;
  title?: string;
  description?: string;
  rating?: number;
  rating_count?: string | number;
  date?: string;
  page_number?: number;
  [key: string]: any; // Allow for dynamic fields
}

export type ViewMode = 'grid' | 'table';
export type Page = 'dashboard' | 'prospects' | 'leads' | 'clients' | 'directoryListings' | 'dataNormalization';
