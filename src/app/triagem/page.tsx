import { redirect } from "next/navigation";

// As perguntas agora acontecem na conversa da tela inicial.
export default function TriagemPage() {
  redirect("/");
}
