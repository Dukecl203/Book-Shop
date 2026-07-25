# Book Shop

Online book shop and inventory system. Customers can browse books, place orders, and leave reviews. Admins manage catalog, suppliers, orders, and stock.

**Backend:** MongoDB + Express · **Frontend:** React + Vite + Ant Design / Bootstrap

## Features

- Book catalog with authors, publishers, and nested categories
- Customer auth, cart/orders, payments, and reviews
- Favorites and order history
- Admin dashboard for books, orders, and inventory supply
- Email notifications (Nodemailer / Resend)
- Documented ERD and MongoDB schema

## Tech Stack

| Layer | Technologies |
|--------|----------------|
| Frontend | React 18, Vite, Ant Design, Bootstrap, Axios, React Router |
| Backend | Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs, Multer, Nodemailer, Resend |

## Docs

- [ERD (Entity Relationship Diagram)](docs/ERD.md) — Mermaid ERD, relationships, enums
- [MongoDB schema](docs/MONGODB-SCHEMA.md) — Collections, indexes, Mongoose notes

## Domain entities

| Entity | Description |
|--------|-------------|
| User | Customers & admins |
| Book | Product (category, publisher, authors) |
| Author / BookAuthor | Many-to-many authorship |
| Category | Tree via `parent_category_id` |
| Publisher | Book publisher |
| Order / OrderItem | Sales order and line items |
| Payment | Payment method & status |
| Review | User reviews on books |
| Supplier / BookSupply | Inventory supply records |

## Prerequisites

- Node.js 18+
- MongoDB running locally or remote URI
- npm

## Quick start

1. **Backend**

```bash
cd backend
cp .env.example .env   # edit MONGODB_URI, JWT_SECRET, etc.
npm install
npm run seed           # optional: admin + sample books
npm run dev
```

API: `http://localhost:5000`

2. **Frontend**

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173` (proxies `/api` to the backend)

### Seed accounts

| Role | Email | Password |
|------|--------|----------|
| Admin | `admin@bookshop.com` | `admin123` |
| Customer | `customer@bookshop.com` | `customer123` |

## License

Educational / portfolio project.
