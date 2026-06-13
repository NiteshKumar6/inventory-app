<<<<<<< HEAD
# InvTrack — Inventory & Order Management System

A full-stack Inventory & Order Management System built with React, FastAPI, PostgreSQL, and Docker.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router, Axios |
| Backend | Python 3.12, FastAPI, SQLAlchemy |
| Database | PostgreSQL 16 |
| Container | Docker + Docker Compose |
| Frontend Deploy | Vercel / Netlify |
| Backend Deploy | Render / Railway |

---

## Features

- **Product Management** — CRUD with SKU uniqueness, stock tracking, low-stock alerts
- **Customer Management** — Create, list, delete with unique email enforcement
- **Order Management** — Multi-item orders with auto stock deduction and total calculation
- **Dashboard** — Live stats: total products, customers, orders, low-stock warnings
- **Business Rules** — Insufficient stock prevention, automatic total calculation, stock restore on order cancel

---

## Local Development (Docker Compose)

### Prerequisites
- Docker Desktop installed and running
- Git

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/inventory-app.git
cd inventory-app

# 2. Copy env file
cp .env.example .env

# 3. Build and start all services
docker compose up --build

# App is now running:
# Frontend → http://localhost:3000
# Backend API → http://localhost:8000
# API Docs (Swagger) → http://localhost:8000/docs
```

---

## Deployment Guide

### Step 1 — Deploy Backend on Render (Free)

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New → **Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Root Directory**: `backend`
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add **Environment Variables**:
   - `DATABASE_URL` → your PostgreSQL connection string (see below)
6. Create a free PostgreSQL database on Render → copy the **External Database URL**
7. Paste that URL as the `DATABASE_URL` env var in your web service
8. Deploy → note your backend URL: `https://your-backend.onrender.com`

> **Alternative**: Railway.app → New Project → Deploy from GitHub → same env vars

---

### Step 2 — Deploy Frontend on Vercel (Free)

1. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
2. Set **Root Directory** to `frontend`
3. Add **Environment Variable**:
   - `REACT_APP_API_URL` = `https://your-backend.onrender.com`
4. Click Deploy

> **Alternative**: Netlify → New Site → Import from Git → same config

---

### Step 3 — Push Backend Image to Docker Hub

```bash
# Build the image
docker build -t YOUR_DOCKERHUB_USERNAME/inventory-backend:latest ./backend

# Login to Docker Hub
docker login

# Push
docker push YOUR_DOCKERHUB_USERNAME/inventory-backend:latest
```

---

## API Reference

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /products/ | Create product |
| GET | /products/ | List all products |
| GET | /products/{id} | Get product |
| PUT | /products/{id} | Update product |
| DELETE | /products/{id} | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /customers/ | Create customer |
| GET | /customers/ | List all customers |
| GET | /customers/{id} | Get customer |
| DELETE | /customers/{id} | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /orders/ | Create order |
| GET | /orders/ | List all orders |
| GET | /orders/{id} | Get order with items |
| DELETE | /orders/{id} | Cancel order (restores stock) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /dashboard/ | Summary stats + low stock |

Full interactive docs at `/docs` (Swagger UI).

---

## Project Structure

```
inventory-app/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app + CORS
│   │   ├── database.py      # SQLAlchemy engine + session
│   │   ├── models/
│   │   │   └── models.py    # Product, Customer, Order, OrderItem
│   │   ├── schemas/
│   │   │   └── schemas.py   # Pydantic request/response models
│   │   └── routes/
│   │       ├── products.py
│   │       ├── customers.py
│   │       ├── orders.py
│   │       └── dashboard.py
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── App.js           # Layout + routing
│   │   ├── App.css          # Design system
│   │   ├── services/api.js  # Axios API layer
│   │   └── pages/
│   │       ├── Dashboard.js
│   │       ├── Products.js
│   │       ├── Customers.js
│   │       ├── Orders.js
│   │       └── OrderDetail.js
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .dockerignore
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Business Logic

- SKU is unique per product
- Customer email is unique
- Inventory cannot go negative
- Orders are blocked if stock is insufficient
- Placing an order auto-deducts stock for each item
- Cancelling an order restores stock
- Order total is calculated server-side (price × qty per item)

---

## Submission Checklist

- [ ] GitHub repository with all code
- [ ] Docker Hub image: `docker.io/YOUR_USERNAME/inventory-backend:latest`
- [ ] Live frontend URL (Vercel/Netlify)
- [ ] Live backend API URL (Render/Railway)
=======
# inventory-app
>>>>>>> 780b789b6ddf3f1afbe88b4a5cc7494df09e0315
