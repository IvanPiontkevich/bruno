import { REDACTED_VALUE } from './rules';

const MIN_SECRET_LENGTH = 4;

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const maskSecretValues = (text: string, secrets: string[]): string => {
  if (!text) return text;
  const usable = Array.from(new Set(secrets.map((s) => (s ?? '').trim())))
    .filter((s) => s.length >= MIN_SECRET_LENGTH)
    .sort((a, b) => b.length - a.length);
  return usable.reduce((acc, secret) => acc.replace(new RegExp(escapeRegExp(secret), 'g'), REDACTED_VALUE), text);
};
