import { catalog, pause } from "@/lib/mock-store";

export async function GET() {
  await pause(250);
  return Response.json(catalog);
}
