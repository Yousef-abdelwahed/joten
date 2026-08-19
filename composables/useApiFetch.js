// composables/useApiFetch.js
import { resolveRequestLang } from "~/composables/useRequestLocale";

const DEFAULT_API_BASE = "https://dashboard.arabianpaints.sa/api/";

const normalizeApiBaseUrl = (value) => {
  if (!value || typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.endsWith("/") ? trimmed : `${trimmed}/`;
};

const resolveApiBaseUrl = (explicitBaseUrl) => {
  const fromOptions = normalizeApiBaseUrl(explicitBaseUrl);
  if (fromOptions) return fromOptions;

  try {
    const config = useRuntimeConfig();
    const fromConfig = normalizeApiBaseUrl(config.public.apiBase);
    if (fromConfig) return fromConfig;
  } catch {
    // After `await`, Nuxt composable context can be gone (SSR).
  }

  return normalizeApiBaseUrl(
    process.env.NUXT_PUBLIC_API_BASE || DEFAULT_API_BASE,
  );
};

const createFetchOptions = (options = {}) => {
  const {
    headers: optionHeaders = {},
    baseURL: optionBaseUrl,
    ...restOptions
  } = options;
  const baseURL = resolveApiBaseUrl(optionBaseUrl);

  const headers = {
    lang: optionHeaders?.lang || resolveRequestLang(),
    ...optionHeaders,
  };

  return {
    baseURL,
    responseType: "json",
    ...restOptions,
    headers,
  };
};

export const useApiFetch = (url, options = {}) => {
  return useFetch(url, {
    params: options.params || {},
    ...createFetchOptions(options),
    method: "GET",
  });
};

const fetchData = async (url, options = {}, method) => {
  const fetchOptions = createFetchOptions(options);

  if (!fetchOptions.baseURL || !/^https?:\/\//i.test(fetchOptions.baseURL)) {
    const error = new Error(
      `API base URL is missing. Cannot request "${url}".`,
    );
    console.error(`Error fetching data from ${url}:`, error);
    return { data: null, error };
  }

  try {
    const response = await $fetch(url, {
      ...fetchOptions,
      method,
      body: options.body || undefined,
    });

    return { data: response, error: null };
  } catch (error) {
    console.error(`Error fetching data from ${url}:`, error);
    return { data: null, error };
  }
};

export const fetchApiData = (url, options = {}) => {
  return fetchData(url, options, "GET");
};

export const submitApiForm = (
  url,
  formData,
  requireToken,
  method = "POST",
  options = {},
) => {
  return fetchData(url, { ...options, body: formData }, method, requireToken);
};
