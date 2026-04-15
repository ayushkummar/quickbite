# QuickBite Phase 1 Plan

## Core idea

QuickBite is a food delivery platform with three actor groups:

- Customers place food orders from restaurants.
- Restaurants manage menu items and availability.
- Admins oversee users, restaurants, and order activity.

## MVP scope

The MVP focuses on the shortest complete user journey:

- Authentication with customer and admin roles
- Restaurant browsing
- Menu viewing
- Cart management
- Order placement
- Simple admin dashboard

## Long-term roadmap alignment

This repository now includes a working MVP on top of the current stack:

- Frontend: React
- Backend: Node.js + Express
- Auth: JWT via cookie/session token
- Data layer: in-memory seed data for rapid iteration

Your intended production roadmap remains:

- Frontend: Next.js
- Backend: Node.js + Express
- Database: PostgreSQL or MongoDB
- ML service: Python + FastAPI
- Hosting: Vercel + Render or Railway

## Suggested project structure

```text
food-delivery-app/
  frontend/
  backend/
  ml-service/
  database/
```

## Core entities

- Users: id, name, email, password, role, created_at
- Restaurants: id, name, description, location, rating
- Menu items: id, restaurant_id, name, price, category, image_url, availability
- Orders: id, user_id, restaurant_id, status, total_price, created_at
- Order items: id, order_id, menu_item_id, quantity, price

## Implemented in this phase

- Product definition translated into working customer and admin flows
- API routes for auth, restaurants, menu, orders, and admin dashboard
- Frontend screens for login, restaurant discovery, menu browsing, cart, checkout, and admin
- Clear bridge from MVP mock data to future database-backed architecture

## Next phases

1. Replace in-memory data with PostgreSQL or MongoDB models.
2. Add restaurant-side management pages for menu editing and availability.
3. Add payments, image upload, and real-time order status.
4. Split recommendation logic into a Python FastAPI microservice.
