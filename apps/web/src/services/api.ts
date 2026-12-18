import axios from "axios";

const rawBaseUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
// Default to same-origin so Vite dev proxy works (and cookies stay first-party).
export const apiBaseUrl = rawBaseUrl ?? "";

export const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
  // Required so the signed anonymous like cookie is sent/received by the API.
  withCredentials: true,
});

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string | string[]; error?: string }
      | undefined;
    const message = data?.message;
    if (Array.isArray(message) && message.length > 0) return message.join(" ");
    if (typeof message === "string" && message.trim()) return message;
    if (typeof data?.error === "string" && data.error.trim()) return data.error;
    if (error.code === "ECONNABORTED") return "A conexão demorou demais. Tente novamente.";
    if (error.response?.status === 429) return "Muitas tentativas em pouco tempo. Aguarde um momento e tente de novo.";
    if (!error.response) return "Não foi possível conectar à API. Verifique se o backend está em execução.";
    return "A solicitação não pôde ser concluída.";
  }
  if (error instanceof Error && error.message) return error.message;
  return "Algo deu errado. Tente novamente.";
}
