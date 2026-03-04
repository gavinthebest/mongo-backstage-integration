# Backstage MongoDB Entity Provider Integration

This side project demonstrates a production-grade integration between **Backstage (IDP)** and **MongoDB**. It implements a custom **Entity Provider** to automate service discovery by ingesting metadata directly from a NoSQL database into the Backstage Software Catalog.

## 🚀 Overview

In large-scale microservice architectures, service metadata often resides in external databases. This project solves the "manual entry" problem by creating an automated ingestion pipeline.

- **Automated Sync**: Periodically fetches service definitions from MongoDB.
- **Data Mapping**: Transforms unstructured NoSQL documents into Backstage-compliant YAML entities.
- **Dockerized Environment**: One-command setup for the entire infrastructure.

## 🛠️ Tech Stack

- **Backstage**: Developer Portal (Framework).
- **MongoDB**: External Source of Truth (NoSQL).
- **TypeScript**: Implementation of the Provider logic.
- **Docker**: Containerization for local development.

## 📦 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- Yarn Berry
- Docker & Docker Compose

### 2. Spin up MongoDB
```bash
docker-compose up -d
```

### 3. Start Backstage
```bash
yarn install
yarn dev
```
Open http://localhost:3000 and go to **Catalog → Components**. You should see the seed services from MongoDB.

### 4. Test syncing new data from MongoDB
To verify that Backstage picks up **new** documents added to MongoDB (manual insert or another system):

1. **Insert a new document** into `backstage_db.services` using any client (MongoDB Compass, mongosh, or):

```bash
docker exec mongo-backstage mongosh --quiet backstage_db --eval '
  db.services.insertOne({
    name: "payment-api",
    description: "Handles all user payments",
    owner: "team-finance",
    lifecycle: "production"
  })
'
```

2. **Wait for the next sync** (runs ~1s after backend start, then every 10 minutes), or restart the backend (`yarn dev`) so the sync runs again shortly after startup.

3. **Check the Catalog** at http://localhost:3000 — the new component (e.g. **payment-api**) will appear under Components. This confirms Backstage is fetching new data from MongoDB automatically.