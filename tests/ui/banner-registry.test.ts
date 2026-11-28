import { describe, expect, it } from "vitest";
import { MockBannerRegistry } from "../../src/lib/ui/banner-registry";

describe("MockBannerRegistry", () => {
  it("começa sem faixa de exemplo", () => {
    expect(new MockBannerRegistry().hasMock()).toBe(false);
  });

  it("registrar liga e remover desliga, avisando quem escuta", () => {
    const registry = new MockBannerRegistry();
    let calls = 0;
    registry.subscribe(() => (calls += 1));
    const remove = registry.register();
    expect(registry.hasMock()).toBe(true);
    remove();
    expect(registry.hasMock()).toBe(false);
    expect(calls).toBe(2);
  });

  it("duas faixas só apagam quando as duas saem, e remover duas vezes não conta em dobro", () => {
    const registry = new MockBannerRegistry();
    const first = registry.register();
    const second = registry.register();
    first();
    first();
    expect(registry.hasMock()).toBe(true);
    second();
    expect(registry.hasMock()).toBe(false);
  });
});
