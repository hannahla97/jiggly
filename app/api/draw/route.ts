import { getLastDraw, runDraw } from "@/lib/lottery";

export async function GET() {
  return Response.json(getLastDraw());
}

export async function POST() {
  return Response.json(runDraw());
}
