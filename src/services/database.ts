import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

import { executeTrade, type TradeSide } from '@/domain/trading';

export const STARTING_BALANCE_CENTS = 100_000_000;
const SESSION_KEY = 'clearing.session.user-id';
const dbPromise = SQLite.openDatabaseAsync('clearing.db');

export type User = {
  id: number;
  name: string;
  email: string;
  cashCents: number;
};

export type Holding = {
  symbol: string;
  quantity: number;
  averageCostCents: number;
  costBasisCents: number;
};

export type TradeRecord = {
  id: number;
  symbol: string;
  side: TradeSide;
  quantity: number;
  priceCents: number;
  totalCents: number;
  createdAt: string;
};

export async function initializeDatabase() {
  const db = await dbPromise;
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      cash_cents INTEGER NOT NULL CHECK (cash_cents >= 0),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS holdings (
      user_id INTEGER NOT NULL,
      symbol TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      average_cost_cents INTEGER NOT NULL CHECK (average_cost_cents > 0),
      cost_basis_cents INTEGER NOT NULL DEFAULT 0 CHECK (cost_basis_cents >= 0),
      PRIMARY KEY (user_id, symbol),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS trades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      symbol TEXT NOT NULL,
      side TEXT NOT NULL CHECK (side IN ('buy', 'sell')),
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      price_cents INTEGER NOT NULL CHECK (price_cents > 0),
      total_cents INTEGER NOT NULL CHECK (total_cents > 0),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS trades_user_created ON trades(user_id, created_at DESC);
  `);
  const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(holdings)');
  if (!columns.some((column) => column.name === 'cost_basis_cents')) {
    await db.execAsync('ALTER TABLE holdings ADD COLUMN cost_basis_cents INTEGER NOT NULL DEFAULT 0');
  }
  await db.execAsync(
    'UPDATE holdings SET cost_basis_cents = average_cost_cents * quantity WHERE cost_basis_cents = 0',
  );
}

async function hashPassword(password: string, salt: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

async function writeSession(userId: number | null) {
  if (Platform.OS === 'web') {
    if (userId === null) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, String(userId));
    return;
  }
  if (userId === null) await SecureStore.deleteItemAsync(SESSION_KEY);
  else await SecureStore.setItemAsync(SESSION_KEY, String(userId));
}

async function readSession() {
  const value =
    Platform.OS === 'web' ? localStorage.getItem(SESSION_KEY) : await SecureStore.getItemAsync(SESSION_KEY);
  return value ? Number(value) : null;
}

export async function signUp(name: string, email: string, password: string): Promise<User> {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (cleanName.length < 2) throw new Error('Enter your full name');
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) throw new Error('Enter a valid email address');
  if (password.length < 8) throw new Error('Use at least 8 characters for your password');

  const db = await dbPromise;
  const existing = await db.getFirstAsync('SELECT id FROM users WHERE email = ?', cleanEmail);
  if (existing) throw new Error('An account already exists for this email');

  const salt = Crypto.randomUUID();
  const passwordHash = await hashPassword(password, salt);
  const result = await db.runAsync(
    'INSERT INTO users (name, email, password_hash, salt, cash_cents) VALUES (?, ?, ?, ?, ?)',
    cleanName,
    cleanEmail,
    passwordHash,
    salt,
    STARTING_BALANCE_CENTS,
  );
  await writeSession(result.lastInsertRowId);
  return { id: result.lastInsertRowId, name: cleanName, email: cleanEmail, cashCents: STARTING_BALANCE_CENTS };
}

export async function logIn(email: string, password: string): Promise<User> {
  const db = await dbPromise;
  const row = await db.getFirstAsync<{
    id: number;
    name: string;
    email: string;
    cash_cents: number;
    password_hash: string;
    salt: string;
  }>('SELECT id, name, email, cash_cents, password_hash, salt FROM users WHERE email = ?', email.trim());
  if (!row || (await hashPassword(password, row.salt)) !== row.password_hash) {
    throw new Error('Email or password is incorrect');
  }
  await writeSession(row.id);
  return { id: row.id, name: row.name, email: row.email, cashCents: row.cash_cents };
}

export async function restoreSession(): Promise<User | null> {
  const id = await readSession();
  if (!id) return null;
  const user = await getUser(id);
  if (!user) await writeSession(null);
  return user;
}

export async function logOut() {
  await writeSession(null);
}

export async function getUser(id: number): Promise<User | null> {
  const db = await dbPromise;
  const row = await db.getFirstAsync<{ id: number; name: string; email: string; cash_cents: number }>(
    'SELECT id, name, email, cash_cents FROM users WHERE id = ?',
    id,
  );
  return row ? { id: row.id, name: row.name, email: row.email, cashCents: row.cash_cents } : null;
}

export async function getHoldings(userId: number): Promise<Holding[]> {
  const db = await dbPromise;
  const rows = await db.getAllAsync<{
    symbol: string;
    quantity: number;
    average_cost_cents: number;
    cost_basis_cents: number;
  }>(
    'SELECT symbol, quantity, average_cost_cents, cost_basis_cents FROM holdings WHERE user_id = ? ORDER BY symbol',
    userId,
  );
  return rows.map((row) => ({
    symbol: row.symbol,
    quantity: row.quantity,
    averageCostCents: row.average_cost_cents,
    costBasisCents: row.cost_basis_cents,
  }));
}

export async function getTrades(userId: number): Promise<TradeRecord[]> {
  const db = await dbPromise;
  const rows = await db.getAllAsync<{
    id: number;
    symbol: string;
    side: TradeSide;
    quantity: number;
    price_cents: number;
    total_cents: number;
    created_at: string;
  }>('SELECT * FROM trades WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 50', userId);
  return rows.map((row) => ({
    id: row.id,
    symbol: row.symbol,
    side: row.side,
    quantity: row.quantity,
    priceCents: row.price_cents,
    totalCents: row.total_cents,
    createdAt: row.created_at,
  }));
}

export async function placeTrade(
  userId: number,
  symbol: string,
  side: TradeSide,
  quantity: number,
  price: number,
) {
  const db = await dbPromise;
  await db.withExclusiveTransactionAsync(async (tx) => {
    const user = await tx.getFirstAsync<{ cash_cents: number }>('SELECT cash_cents FROM users WHERE id = ?', userId);
    if (!user) throw new Error('Your session has expired');
    const holding = await tx.getFirstAsync<{
      quantity: number;
      average_cost_cents: number;
      cost_basis_cents: number;
    }>(
      'SELECT quantity, average_cost_cents, cost_basis_cents FROM holdings WHERE user_id = ? AND symbol = ?',
      userId,
      symbol,
    );
    const result = executeTrade(
      { cashCents: user.cash_cents, owned: holding?.quantity ?? 0 },
      side,
      quantity,
      price,
    );
    const priceCents = Math.round(price * 100);

    await tx.runAsync('UPDATE users SET cash_cents = ? WHERE id = ?', result.cashCents, userId);
    if (result.owned === 0) {
      await tx.runAsync('DELETE FROM holdings WHERE user_id = ? AND symbol = ?', userId, symbol);
    } else if (side === 'buy') {
      const costBasis = (holding?.cost_basis_cents ?? 0) + result.totalCents;
      const averageCost = Math.round(costBasis / result.owned);
      await tx.runAsync(
        `INSERT INTO holdings (user_id, symbol, quantity, average_cost_cents, cost_basis_cents)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_id, symbol) DO UPDATE SET
           quantity = excluded.quantity,
           average_cost_cents = excluded.average_cost_cents,
           cost_basis_cents = excluded.cost_basis_cents`,
        userId,
        symbol,
        result.owned,
        averageCost,
        costBasis,
      );
    } else {
      const remainingBasis = Math.round((holding!.cost_basis_cents * result.owned) / holding!.quantity);
      await tx.runAsync(
        'UPDATE holdings SET quantity = ?, cost_basis_cents = ?, average_cost_cents = ? WHERE user_id = ? AND symbol = ?',
        result.owned,
        remainingBasis,
        Math.round(remainingBasis / result.owned),
        userId,
        symbol,
      );
    }
    await tx.runAsync(
      'INSERT INTO trades (user_id, symbol, side, quantity, price_cents, total_cents) VALUES (?, ?, ?, ?, ?, ?)',
      userId,
      symbol,
      side,
      quantity,
      priceCents,
      result.totalCents,
    );
  });
}
