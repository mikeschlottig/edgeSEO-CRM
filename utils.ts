import type { ISODateString } from './types';

export const nowISO = (): ISODateString => new Date().toISOString() as ISODateString;

export const uuid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
