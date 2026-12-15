# Provident Legacy Partners

Marketing site built with Vite, TypeScript, Tailwind CSS, and DaisyUI.

## Local Development

Use Node.js 24:

```powershell
npm ci
npm run dev
```

## Validation

```powershell
npm test
npm run guardrails
npm run build
```

## Cloudflare Deployment

Cloudflare Workers Builds deploys the `main` branch with `npm run build` and `npx wrangler deploy`. The review Worker remains on its `workers.dev` address with indexing disabled; no custom domain is configured.
