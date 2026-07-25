# Book Shop / Book Management System

Book shop and inventory system.  
**Backend:** MongoDB + Express · **Frontend:** React + Bootstrap

---

## Docs

- **[ERD (Entity Relationship Diagram)](docs/ERD.md)** — Full ERD (Mermaid), relationships, enums, category tree
- **[MongoDB schema](docs/MONGODB-SCHEMA.md)** — Collections, indexes, Mongoose notes

---

## Entities (from ERD)

| #  | Entity      | Description |
|----|-------------|-------------|
| 1  | User        | Customers & admins (role, orders, reviews) |
| 2  | Book        | Main product (category, publisher, authors) |
| 3  | Author      | Book authors |
| 4  | BookAuthor  | Book ↔ Author (many-to-many) |
| 5  | Category    | Classification (tree via parent_category_id) |
| 6  | Publisher   | Book publisher |
| 7  | Order       | Sales order (user, payment, status) |
| 8  | OrderItem   | Line items (order, book, quantity, price) |
| 9  | Payment     | Payment method & status |
| 10 | Review      | User reviews on books |
| 11 | Supplier    | Inventory supplier |
| 12 | BookSupply  | Book supply / import records |

---

## Quick start

1. **MongoDB** must be running locally (or set `MONGODB_URI` in `backend/.env`).

2. **Backend** (Express + MongoDB):
   ```bash
   cd backend
   cp .env.example .env   # edit .env if needed
   npm install
   npm run seed           # optional: seed admin + sample books
   npm run dev
   ```
   API: http://localhost:5000

3. **Frontend** (React + Bootstrap):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   App: http://localhost:5173 (proxies `/api` to backend)

**Seed accounts:**  
- Admin: `admin@bookshop.com` / `admin123`  
- Customer: `customer@bookshop.com` / `customer123`

See `docs/ERD.md` for the full diagram and relationship overview.
