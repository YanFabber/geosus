import { neighborhoods } from "@/lib/units/catalog";

export function GET() {
  return Response.json({ bairros: neighborhoods, precisao: "aproximada" });
}
