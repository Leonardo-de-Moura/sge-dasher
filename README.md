# sge-dash — Frontend SGE-IFCE (React + TypeScript + Vite)

Interface web do **Sistema de Gestão de Eventos (SGE-IFCE)**, estruturada ao lado do backend `../Sge-backbone`.

## ⚙️ Configuração

Copie o exemplo de ambiente:
```bash
cp .env.example .env
```

O servidor de desenvolvimento (`server.ts` ou `vite.config.ts`) encaminha `/api/*` e `/health` para `SGE_BACKEND_URL` (padrão `http://localhost:5000`, onde roda o `../Sge-backbone`).

## 🚀 Execução

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:3000`
- Proxy API: `http://localhost:5000` (`../Sge-backbone`)
- Build: `npm run build`
- Lint TypeScript: `npm run lint`

## Deploy na Vercel

- **Root Directory:** `sge-dash`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- Em `vercel.json`, substitua `SUA-API-AQUI` pelo host HTTPS público do backend. O arquivo encaminha `/api/*` para a API e outras rotas para `/index.html`.
- Variáveis do frontend: `VITE_USE_MOCK=false` e `VITE_PUBLIC_APP_URL=https://sge-dasher.vercel.app`. Com o proxy configurado, mantenha `VITE_API_BASE_URL` e `VITE_BASE_URL` vazias/ausentes.
- Configure também `FRONTEND_BASE_URL=https://sge-dasher.vercel.app` no backend para links de confirmação/reset e QR Codes; a origem correspondente deve constar em `ALLOWED_ORIGINS`.

Se optar por chamar a API diretamente (sem rewrite), configure `VITE_API_BASE_URL` com a origem/base HTTPS da API e permita no CORS do backend a origem exata do frontend com credenciais. O cookie de refresh precisará de `Secure` e `SameSite=None`.
