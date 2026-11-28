/**
 * Conta quantas faixas "Dados de exemplo" estão na tela. Quando há alguma, a faixa
 * "Modo demonstração" se esconde: a pessoa vê uma faixa só (a mais específica).
 */
export class MockBannerRegistry {
  private count = 0;
  private readonly listeners = new Set<() => void>();

  /** Registra uma faixa de dados de exemplo; devolve a função que a remove. */
  register = (): (() => void) => {
    this.count += 1;
    this.notify();
    let removed = false;
    return () => {
      if (removed) return;
      removed = true;
      this.count -= 1;
      this.notify();
    };
  };

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  hasMock = (): boolean => this.count > 0;

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }
}

export const mockBanners = new MockBannerRegistry();
