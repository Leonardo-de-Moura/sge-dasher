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
