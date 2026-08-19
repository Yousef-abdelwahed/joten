import axios from "axios";
import { resolveRequestLang } from "~/composables/useRequestLocale";

export const useApi = () => {
  const config = useRuntimeConfig();
  const baseURL = config.public.apiBase || "";

  const instance = axios.create({
    baseURL: baseURL || "https://dashboard.arabianpaints.sa/api/",
    timeout: 8000,
  });

  instance.interceptors.request.use((request) => {
    const headers = request.headers || {};
    if (!headers.lang) {
      headers.lang = resolveRequestLang();
    }
    request.headers = headers;
    return request;
  });

  return instance;
};
