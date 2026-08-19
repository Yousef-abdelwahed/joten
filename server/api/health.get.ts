export default defineEventHandler(() => {
  return {
    ok: true,
    service: "nuxt",
    at: new Date().toISOString(),
  };
});
