import type { Prospect, Lead, Client, Task, BaseEntity, ISODateString } from './types';
import { nowISO, uuid } from './utils';

// Generic factory helper to handle base properties
const makeBaseEntity = <T extends object>(data: T): T & { id: string; created_at: ISODateString; updated_at: ISODateString } => ({
  ...data,
  id: uuid(),
  created_at: nowISO(),
  updated_at: nowISO(),
});

export const makeProspect = (p: Omit<Prospect, keyof BaseEntity>): Prospect => makeBaseEntity(p);

export const makeLead = (l: Omit<Lead, keyof BaseEntity | 'tasks'> & { tasks?: Task[] }): Lead => ({
    ...makeBaseEntity(l),
    tasks: l.tasks ?? [],
});

export const makeClient = (c: Omit<Client, keyof BaseEntity>): Client => makeBaseEntity(c);

export const makeTask = (t: Omit<Task, keyof BaseEntity>): Task => makeBaseEntity(t);
