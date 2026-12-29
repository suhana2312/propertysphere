# PropertySphere — Project Showcase (28 December 2026)

**Project 13 | Technical Skills Evaluation Cohort | Handbook v1.0**  
**Live Application:** https://propertysphere-web-ruby.vercel.app/  
**Public Search:** https://propertysphere-web-ruby.vercel.app/search  
**Demo Login:** https://propertysphere-web-ruby.vercel.app/login  

---

## 01 / Overview
PropertySphere is a unified educational real estate platform connecting property discovery, rental lifecycle operations, and facility management across six role-specific portals backed by a shared architecture.

- **6 / 6 Demo Accounts:** One-click login succeeded across Property Owner, Broker, Prospective Tenant, Active Tenant, Facility Manager, and Administrator.
- **13 Core Functional Areas:** Properties, Units, Listings, Search, Inquiries, Visits, Applications, Leases, Rent, Deposits, Maintenance, Documents, and Payments.
- **15 Assessment Areas:** Full-stack frontend, Express REST APIs, PostgreSQL relational database, authorization, Python analytics, FastAPI geospatial search, rental lifecycle engine, integrations, Docker, Git collaboration, CI/CD, workflow testing, API documentation, deployment, and incident simulation.

## 02 / Six Role-Based Portals
1. **Property Owner:** Owned properties, units, occupancy and rent metrics, and property creation form.
2. **Broker:** Kanban and table views, inquiries, and scheduled site visits.
3. **Prospective Tenant:** Sign-in, search, listing details, and inquiry submission.
4. **Active Tenant:** Active lease details, rent schedules, and sandbox payment controls.
5. **Facility Manager:** Assigned maintenance tickets, repair costs, and work status actions.
6. **Administrator:** Platform user directory and audit-log visibility.

## 03 / Architecture & Technology Stack
- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, Zod, Lucide Icons, Recharts.
- **Core Backend:** Node.js, Express.js REST API (`/api/v1`), RBAC, resource-level authorization, transactional lease activation.
- **Analytics & Geospatial:** Python 3, FastAPI, Pydantic, HTTPX, pytest (Haversine distance & portfolio analytics).
- **Persistence & Jobs:** PostgreSQL (Neon Serverless Postgres), Redis, BullMQ workers.
- **Delivery & DevOps:** Docker, Docker Compose, GitHub Actions CI/CD, OpenAPI 3.1, Postman collection, HTTPS deployment on Vercel.
