import { buyTicket, listTickets } from "@/lib/lottery";

export async function GET() {
  return Response.json(listTickets());
}

export async function POST(req: Request) {
  const { name, numbers } = await req.json();
  if (typeof name !== "string" || !Array.isArray(numbers)) {
    return Response.json({ error: "name and numbers are required" }, { status: 400 });
  }
  try {
    return Response.json(buyTicket(name, numbers), { status: 201 });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
