import { neighborhoods } from "@/lib/units/catalog";
import type { BairrosResponse } from "@/lib/units/types";

export function GET() {
  return Response.json({ bairros: neighborhoods, precisao: "aproximada" } satisfies BairrosResponse);
}
