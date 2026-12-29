# Deploying PropertySphere to Vercel & Render (Isolated, Zero Impact on Existing Projects)

All services below are created as **brand-new, isolated resources** so existing Vercel or Render projects are never modified.

## Step 1: Push PropertySphere to a New GitHub Repository
```bash
cd C:\Users\ASUS\.gemini\antigravity\scratch\propertysphere
git remote add origin https://github.com/<your-username>/propertysphere.git
git push -u origin master
```

## Step 2: Deploy Backend, Python Service, Worker, PostgreSQL & Redis on Render
1. In Render Dashboard, click **New + -> Blueprint** (do not edit any existing services).
2. Connect your new `propertysphere` GitHub repository.
3. Render automatically reads [render.yaml](file:///C:/Users/ASUS/.gemini/antigravity/scratch/propertysphere/render.yaml) and provisions:
   - `propertysphere-db` (PostgreSQL, Free)
   - `propertysphere-redis` (Redis, Free)
   - `propertysphere-analytics` (FastAPI Python service)
   - `propertysphere-api` (Express REST API)
   - `propertysphere-worker` (BullMQ worker)
4. Run initial schema & synthetic seeds once against `propertysphere-db` External/Internal URL:
   ```bash
   psql "$DATABASE_URL" -f database/migrations/001_initial_schema.sql
   psql "$DATABASE_URL" -f database/seeds/001_seed_data.sql
   ```

## Step 3: Deploy Frontend (`apps/web`) on Vercel
1. In Vercel Dashboard, click **Add New... -> Project** (do not touch existing projects).
2. Import the `propertysphere` repository and set **Root Directory** to `apps/web`.
3. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL=https://<your-propertysphere-api>.onrender.com/api/v1`
4. Deploy and copy your new `https://<your-propertysphere-web>.vercel.app` URL.
5. Set `FRONTEND_URL=https://<your-propertysphere-web>.vercel.app` on `propertysphere-api` in Render so CORS allows only your new frontend.
