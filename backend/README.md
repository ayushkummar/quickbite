# QuickBite Backend MVP

This backend provides a mock-data MVP for the QuickBite food delivery app.

## Available demo accounts

- Admin: `admin@quickbite.com` / `admin123`
- Customer: `customer@quickbite.com` / `customer123`

## API routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/restaurants`
- `GET /api/restaurants/discover/tripadvisor?query=pizza&location=Bengaluru`
- `GET /api/restaurants/tripadvisor/:locationId`
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/admin/dashboard`

## Notes

- The MVP uses in-memory data so it works without database setup.
- Your long-term roadmap can replace the store with PostgreSQL or MongoDB later.
- Add `TRIPADVISOR_API_KEY` to `backend/.env` to enable live restaurant discovery in the UI.
