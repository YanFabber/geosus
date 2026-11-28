export const SAMU_PHONE = "192";
export const CVV_PHONE = "188";

/** Sinal ligado a saúde mental (mostra também o CVV 188). Ex.: `isMentalHealthSignal("Pensamento de se matar")` → true */
export function isMentalHealthSignal(sinal: string | null): boolean {
  if (!sinal) return false;
  const text = sinal
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  return ["mental", "suic", "matar"].some((word) => text.includes(word));
}

/** 2.1 → "2,1 km". */
export function formatKm(km: number): string {
  return `${km.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;
}

/** Frase de plano B ("se não conseguir ligar"), com ou sem hospital conhecido. */
export function fallbackHospitalLine(hospital: { nome: string; distanciaKm: number } | null): string {
  if (!hospital) return "Se não conseguir ligar, vá à UPA ou ao hospital mais perto.";
  return `Se não conseguir ligar, vá ao ${hospital.nome}, a ${formatKm(hospital.distanciaKm)}.`;
}
