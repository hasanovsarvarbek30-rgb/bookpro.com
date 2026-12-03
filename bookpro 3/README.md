# BookPro

Professional digital e-book & audiobook platform with a secure Node.js + Express + SQLite backend and a role-protected 4-tab `/admin` dashboard.

## Quick Start (Custom Server / VPS)
```bash
npm install
npm start
```
- **Website:** `http://localhost:3080/` (or behind Nginx reverse proxy on your custom domain)
- **Admin Dashboard:** `http://localhost:3080/admin`
- **Default Admin Login:** `admin@kitobpro.uz` / `Admin1234!`

## Production Hosting Checklist
1. Set environment variables:
   - `NODE_ENV=production`
   - `PORT=3080`
   - `JWT_SECRET=<your-long-random-secret>`
2. Run with PM2:
   ```bash
   pm2 start server/index.js --name bookpro
   pm2 save
   ```
3. SQLite database is stored persistently in `data/kitobpro.db`, and uploaded book covers, e-books, and audio chapters are stored in `public/uploads/`.
