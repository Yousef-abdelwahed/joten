# Production Deploy Checklist (Nuxt SSR)

Use this checklist after every frontend release.

## Required server steps

```bash
cd /path/to/project
git pull

# .env must exist BEFORE build
cat .env | grep NUXT_PUBLIC_API_BASE
# Expected:
# NUXT_PUBLIC_API_BASE=https://dashboard.arabianpaints.sa/api/

npm ci
npm run build

pm2 delete nuxt || true
pm2 start ecosystem.config.cjs
pm2 save
```

## Health checks (on server)

```bash
curl -s http://127.0.0.1:5029/api/health
curl -I http://127.0.0.1:5029/ar/category/44
curl -I http://127.0.0.1:5029/ar/products/144/fenomastic-wonderwall-lux
curl -I http://127.0.0.1:5029/ar/colors/421/test
```

Expected:
- `/api/health` returns JSON with `"ok": true`
- detail routes return `200` (or `301` slug correction), not `404`/homepage fallback

## API checks (on server)

```bash
curl -s -H "lang: ar" "https://dashboard.arabianpaints.sa/api/product-details/144" | head -c 200
curl -s -H "lang: ar" "https://dashboard.arabianpaints.sa/api/color-details/421?page=1" | head -c 200
```

Expected JSON `"key":"success"`.

## Browser smoke test (incognito)

1. `/ar/category/44`
2. `/ar/products/144/fenomastic-wonderwall-lux`
3. `/ar/products/144/fenomastic-wonderwall-lux/630`
4. `/ar/colors/421/رفرش`

## Notes

- Do not deploy only source files without running `npm run build` on server.
- PM2 must run `.output/server/index.mjs` (port `5029`).
- If product/color pages show homepage, check PM2 logs and Apache proxy fallback.
