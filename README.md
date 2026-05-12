# Basic NestJS Inventory App

Minimal inventory management system built to test core NestJS concepts:

- JWT auth with `admin` and `staff` roles
- Products, suppliers, stock requests, and sales tracking
- Search/filter inventory
- Admin CRUD endpoints
- File uploads for product images
- CSV/PDF export
- Scheduled low-stock alerts
- TypeORM with SQLite by default and PostgreSQL-ready env config

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Copy env values:

```bash
copy .env.example .env
```

3. Run the app:

```bash
npm run start:dev
```

## Demo Users

- `admin@example.com` / `admin123`
- `staff@example.com` / `staff123`

## Main Routes

- `POST /auth/login`
- `GET /products`
- `GET /products?search=lap&category=Electronics&lowStock=true`
- `POST /stock-requests`
- `GET /admin/products`
- `POST /admin/products`
- `GET /admin/suppliers`
- `GET /admin/analytics/summary`
- `GET /admin/exports/products.csv`
- `GET /admin/exports/analytics.pdf`

## Notes

- The app seeds demo users, suppliers, products, and sales on startup.
- SQLite is the default for easy local testing.
- To use PostgreSQL, set `DB_TYPE=postgres` and update the DB env values.
