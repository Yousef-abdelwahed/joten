export const useDashboardApi = () => {
  const config = useRuntimeConfig();
  const locale = useRequestLocale();
  const tokenCookie = useCookie("token");
  const apiBase = config.public.apiBase || "";

  const buildApiUrl = (path: string) => {
    if (!apiBase) return path;
    return `${apiBase.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
  };

  const getHeaders = (headers = {}) => {
    const requestHeaders = {
      lang: locale.value || "ar",
      ...headers,
    };

    if (tokenCookie.value && !requestHeaders.Authorization) {
      requestHeaders.Authorization = `Bearer ${tokenCookie.value}`;
    }

    return requestHeaders;
  };

  const get = async (path, options = {}) => {
    const response = await fetch(buildApiUrl(path), {
      method: "GET",
      headers: getHeaders(options.headers),
    });

    if (!response.ok) {
      throw new Error(`Dashboard API request failed: ${response.status}`);
    }

    return JSON.parse(await response.text());
  };

  return {
    get,
  };
};
