export default defineEventHandler((event) => {
  const url = getRequestURL(event);
  const path = url.pathname;

  // Only log product and color detail routes
  if (!/\/(products|colors)\/\d+\//.test(path)) return;

  console.log(`[DEBUG-REQ] ${event.method} ${path}${url.search || ""}`);

  // Intercept the response to log redirects
  event.node.res.on("finish", () => {
    const status = event.node.res.statusCode;
    const location = event.node.res.getHeader("location");
    if (status >= 300 && status < 400 && location) {
      console.log(`[DEBUG-REDIRECT] ${status} ${path} -> ${location}`);
    } else {
      console.log(`[DEBUG-RES] ${status} ${path}`);
    }
  });
});
