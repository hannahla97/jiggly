"use client";
import { useEffect, useState } from "react";
import type { Draw, Ticket } from "@/lib/lottery";

const aud = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 });

export default function Home() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [draw, setDraw] = useState<Draw | null>(null);
  const [name, setName] = useState("");
  const [picks, setPicks] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState("");

  async function load() {
    setTickets(await fetch("/api/tickets").then((r) => r.json()));
    setDraw(await fetch("/api/draw").then((r) => r.json()));
  }
  useEffect(() => {
    load();
  }, []);

  async function buy(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/tickets", {
      method: "POST",
      body: JSON.stringify({ name, numbers: picks.map(Number) }),
    });
    setError(res.ok ? "" : (await res.json()).error);
    if (res.ok) setPicks(Array(6).fill(""));
    load();
  }

  async function runDraw() {
    await fetch("/api/draw", { method: "POST" });
    load();
  }

  return (
    <main>
      <h1>Lottery</h1>
      <p>Pick 6 numbers from 1 to 40. 3 matches win $10, 6 matches win $1,000,000.</p>

      <form onSubmit={buy}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        <div>
          {picks.map((p, i) => (
            <input
              key={i}
              type="number"
              min={1}
              max={40}
              style={{ width: 48 }}
              value={p}
              onChange={(e) => setPicks(picks.map((v, j) => (j === i ? e.target.value : v)))}
            />
          ))}
        </div>
        <button>Buy ticket</button>
        {error && <p style={{ color: "crimson" }}>{error}</p>}
      </form>

      <h2>Tickets in this round ({tickets.length})</h2>
      <ul>
        {tickets.map((t) => (
          <li key={t.id}>
            {t.name}: {t.numbers.join(", ")}
          </li>
        ))}
      </ul>
      <button onClick={runDraw} disabled={tickets.length === 0}>
        Run draw
      </button>

      {draw && (
        <>
          <h2>Last draw: {draw.winning.join(", ")}</h2>
          <ul>
            {draw.results.map((r) => (
              <li key={r.ticket.id}>
                {r.ticket.name} ({r.ticket.numbers.join(", ")}): {r.matches} matches, {aud.format(r.prize)}
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
