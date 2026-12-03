export const PICK = 6;
export const MAX = 40;

export type Ticket = { id: number; name: string; numbers: number[] };
export type Result = { ticket: Ticket; matches: number; prize: number };
export type Draw = { winning: number[]; results: Result[] };

// Prize in AUD by number of matches. Fewer than 3 matches wins nothing.
const PRIZES: Record<number, number> = { 3: 10, 4: 100, 5: 5_000, 6: 1_000_000 };

let tickets: Ticket[] = [];
let lastDraw: Draw | null = null;
let nextId = 1;

export function listTickets(): Ticket[] {
  return tickets;
}

export function getLastDraw(): Draw | null {
  return lastDraw;
}

export function buyTicket(name: string, numbers: number[]): Ticket {
  if (!name.trim()) throw new Error("name is required");
  const valid = numbers.length === PICK && numbers.every((n) => Number.isInteger(n) && n >= 1 && n <= MAX);
  if (!valid) throw new Error(`pick ${PICK} whole numbers between 1 and ${MAX}`);
  const ticket = { id: nextId++, name: name.trim(), numbers };
  tickets.push(ticket);
  return ticket;
}

export function randomNumbers(): number[] {
  const pool = Array.from({ length: MAX }, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, PICK).sort((a, b) => a - b);
}

export function score(ticket: Ticket, winning: number[]): Result {
  const matches = ticket.numbers.filter((n) => winning.includes(n)).length;
  return { ticket, matches, prize: PRIZES[matches] ?? 0 };
}

// Settles every ticket against the winning numbers, then clears them for the next round.
export function runDraw(winning: number[] = randomNumbers()): Draw {
  lastDraw = { winning, results: tickets.map((t) => score(t, winning)) };
  tickets = [];
  return lastDraw;
}
