import { describe, expect, it } from "vitest";
import { unitsStateComesBeforeWarnings, type UnitsStatus } from "../../src/lib/ui/result-order";

describe("unitsStateComesBeforeWarnings", () => {
  it("sobe o estado com a ação quando não há unidade para mostrar", () => {
    expect(unitsStateComesBeforeWarnings("none")).toBe(true);
    expect(unitsStateComesBeforeWarnings("error")).toBe(true);
  });

  it("mantém os sinais de alarme antes das unidades nos outros estados", () => {
    const unchanged: UnitsStatus[] = ["loading", "ok", "needBairro", "alarm"];
    for (const status of unchanged) {
      expect(unitsStateComesBeforeWarnings(status)).toBe(false);
    }
  });
});
