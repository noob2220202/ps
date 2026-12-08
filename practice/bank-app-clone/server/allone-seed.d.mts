export function setAlloneStatement(data: unknown): void;
export function normalizeAlloneStatement(s: unknown): {
  balance: number;
  rows: { at: string; name: string; amount: number; type: string }[];
  name?: string;
  accountNumber?: string;
  product?: string;
};
export function seedAlloneFromStatement(d: any, userName: string, statement: unknown): void;
