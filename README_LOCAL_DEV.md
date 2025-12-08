# Imobi Contract – Ambiente Local

## Backend
1. `cd backend`
2. `npm install`
3. `npx prisma migrate dev`
4. `npm run dev`

Variáveis de ambiente (veja `backend/.env.example`):
- `GOOGLE_API_KEY=`
- `MP_ACCESS_TOKEN=`
- `FRONTEND_BASE_URL=http://localhost:5173`
- `API_BASE_URL=http://localhost:4000`
- `DATABASE_URL="file:./dev.db"`

## Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

Variáveis de ambiente (veja `frontend/.env.example`):
- `VITE_API_BASE_URL=http://localhost:4000`

## Fluxos para testar rapidamente
- **Vistoria com IA**: na aba Vistorias (/app), envie fotos, clique em “Analisar com IA” e depois “Salvar vistoria”.
- **Assinatura (Mercado Pago)**: na landing (/), escolha um plano, informe e-mail e avance para o checkout. Depois consulte o status em `/app/assinatura/retorno`.
