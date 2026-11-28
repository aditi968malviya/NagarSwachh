# NagarSwach — Smart Municipal Waste Management & Circular Operations Platform

![Node](https://img.shields.io/badge/Node.js-22.x-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21.x-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208.x-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-18.3.x-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5.4.x-646CFF?logo=vite&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-4.8.x-010101?logo=socket.io&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9.x-199900?logo=leaflet&logoColor=white)

An enterprise-grade civic tech platform for municipal corporations to digitize and monitor end-to-end municipal solid waste operations—featuring real-time GPS fleet tracking and automated complaint dispatching, multi-stream waste segregation accounting, recycling plant material recovery telemetry, landfill capacity exhaustion analytics, and citizen grievance redressal.

---

## Table of Contents

1. [Overview](#overview)
2. [Demo Accounts](#demo-accounts)
3. [Features](#features)
4. [Architecture Diagram](#architecture-diagram)
5. [Tech Stack](#tech-stack)
6. [Database Schema & Data Models](#database-schema--data-models)
7. [Key Design Decisions](#key-design-decisions)
8. [Real-Time Fleet Simulation & Dispatch Engine](#real-time-fleet-simulation--dispatch-engine)
9. [Waste Segregation & Material Stream Lifecycle](#waste-segregation--material-stream-lifecycle)
10. [Authorization & Role-Based Access Control (RBAC)](#authorization--role-based-access-control-rbac)
11. [WebSocket Event Architecture (Socket.io)](#websocket-event-architecture-socketio)
12. [Analytics, ESG & Municipal Reporting](#analytics-esg--municipal-reporting)
13. [API Documentation](#api-documentation)
14. [Local Setup & Installation](#local-setup--installation)
15. [Project Structure](#project-structure)
16. [Production Build & Deployment](#production-build--deployment)

---

## Overview

**NagarSwach** bridges the gap between municipal sanitation directors, ward supervisors, field operators, and citizens. Designed to meet the reporting standards of modern urban missions (e.g., Swachh Bharat Urban / Smart Cities Mission), the platform replaces fragmented manual logbooks with a unified digital command center:

- **Real-Time GPS Fleet Tracking & Simulation:** Simulates sanitation vehicle movements across municipal wards at configurable speeds (1x, 2x, 5x). Integrated Haversine proximity algorithms continuously match open citizen complaints to the nearest available truck in the ward.
- **Granular Waste Stream Accounting:** Logs wet, dry, hazardous, e-waste, and mixed collection streams per ward and shift. Auto-calculates segregation rates, diversion indices, and fuel efficiency metrics.
- **Processing Plant & Landfill Monitoring:** Tracks operational throughput for 8 plant types (Composting, Bio-CNG/Biomethanation, MRF, Plastic Recycling, E-Waste Dismantling, Waste-to-Energy, C&D Recycling). Landfill telemetry monitors volumetric capacity exhaustion, cell utilization, methane capture, and leachate treatment flags.
- **Citizen Grievance Redressal:** Citizens report overflowing bins, missed collections, and illegal dumping with map coordinates and landmark photos. Real-time timeline events notify citizens when a vehicle is dispatched, reaches the site, and resolves the issue.
- **Zero-Config In-Memory Fallback:** If an external MongoDB cluster is not provided, the backend seamlessly launches an isolated `mongodb-memory-server` and seeds realistic municipal data (Pune metropolitan grid, 12 wards, 7 processing plants, 2 landfills, 15+ vehicles).

---

## Demo Accounts

The database is pre-seeded with accounts representing the municipal administrative hierarchy:

| Role | Email | Password | Department | Primary Responsibilities |
|---|---|---|---|---|
| **Admin** | `admin@cleancity.gov` | `admin123` | Solid Waste Management Dept. | Full system governance, user provisioning, municipal targets, simulation overrides |
| **Supervisor** | `supervisor@cleancity.gov` | `super123` | Zonal Operations | Ward performance oversight, fleet allocation, analytics, alert management |
| **Operator** | `operator@cleancity.gov` | `oper123` | Field Data Entry | Daily shift collection entry, plant log updates, landfill weighbridge logging |
| **Citizen** | `citizen@cleancity.gov` | `citizen123` | Citizen | Submitting complaints, tracking assigned pickup vehicles, viewing status |

> Citizens can also create new personal accounts directly via public registration (`POST /api/auth/register`). Staff accounts are provisioned exclusively by Municipal Administrators.
>
> 💡 *For the complete module-by-module and endpoint permission breakdown, see [Authorization & RBAC](#authorization--role-based-access-control-rbac).*

---

## Features

- **Full MERN Stack Single-Repository Architecture** — Express API with modular controllers and a modern React 18 single-page dashboard.
- **Interactive Geospatial Visualization (Leaflet)** — Ward boundaries, plant locations, active service requests, and live vehicle markers with real-time direction heading and route polylines.
- **Real-Time WebSockets (Socket.io)** — Sub-second live map synchronization with room-level privacy isolation (`staff:all`, `staff:controllers`, `user:<id>`).
- **Autonomous Dispatching Algorithm** — Proximity-based nearest-vehicle assignment with state-machine transition logging (`Open → Dispatched → In progress → Resolved`).
- **Automated Segregation Validation** — Mongoose pre-validate hooks calculate total tonnage and strict segregation percentages across wet, dry, hazardous, e-waste, and mixed fractions.
- **Circular Economy Telemetry** — Tracks input vs. recovered materials and process reject fractions; alerts operators when plants exceed capacity or experience extended downtime.
- **Landfill Exhaustion Forecaster** — Monitors baseline historical tonnage plus cumulative daily dumps against total design capacity, calculating remaining lifespan years and landfill diversion rates.
- **Executive ESG & Sustainability Reports** — Monthly trend analysis, GHG emission reduction estimations (organic composting vs. methane generation), and ward cleanliness leaderboards.
- **Production-Ready Vite Configuration** — Optimized manual chunk splitting (`react`, `charts`, `map`) with IPv4 loopback dev-server reverse proxying.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           Client Tier (React 18 + Vite)                         │
│   • Dashboard & Recharts       • Leaflet Live Map       • Service Requests      │
│   • Segregation Shift Forms    • Plant & Landfill Logs  • Role-Guarded Router   │
└───────────────────────┬─────────────────────────────────┬───────────────────────┘
                        │                                 │
                 HTTP REST (/api)                WebSockets (/socket.io)
                        │                                 │
                        ▼                                 ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                      Express Application Server (:5000)                         │
│                                                                                 │
│   ┌────────────────────────────────┐   ┌────────────────────────────────────┐   │
│   │       Middleware Pipeline      │   │         Socket.io Engine           │   │
│   │ • CORS & Body Parser           │   │ • JWT Handshake Authentication     │   │
│   │ • Morgan (selective logging)   │   │ • Room Partitioning:               │   │
│   │ • JWT protect & authorize      │   │   - staff:all (Full City Stream)   │   │
│   │ • Error Handler & Sanitization │   │   - user:{id} (Citizen Scoped)     │   │
│   └────────────────┬───────────────┘   └─────────────────▲──────────────────┘   │
│                    │                                     │                      │
│                    ▼                                     │                      │
│   ┌────────────────────────────────┐                     │                      │
│   │         API Controllers        │                     │                      │
│   │ • Auth & User Provisioning     │                     │                      │
│   │ • Wards, Vehicles & Plants     │                     │                      │
│   │ • Waste Collections & Landfill │                     │                      │
│   │ • Grievance Redressal (CRUD)   │                     │                      │
│   │ • Executive Analytics & Alerts │                     │                      │
│   └────────────────┬───────────────┘                     │                      │
│                    │                                     │                      │
│                    ▼                                     │                      │
│   ┌──────────────────────────────────────────────────────┴──────────────────┐   │
│   │               Autonomous Fleet Simulation & Dispatch Engine             │   │
│   │ • Haversine distance matrix calculator                                  │   │
│   │ • Nearest-neighbor auto-dispatch queue                                  │   │
│   │ • Real-time vehicle coordinate interpolation (1x, 2x, 5x ticks)         │   │
│   │ • State machine: Idle ➔ Dispatched ➔ Collecting ➔ Returning ➔ Idle      │   │
│   └────────────────────────────────┬────────────────────────────────────────┘   │
└────────────────────────────────────┼────────────────────────────────────────────┘
                                     │
                             Mongoose ODM
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                             Database Layer (MongoDB)                            │
│                                                                                 │
│   • Users (RBAC, bcrypt passwords)        • Wards (zones, targets, depots)      │
│   • Vehicles (types, drivers, fuel)       • Collections (waste fractions, rate) │
│   • RecyclingPlants (capacity, materials) • PlantLogs (inputs, recovered, kWh)  │
│   • Landfills (capacity, methane, cells)  • LandfillEntries (tonnage, wasteType)│
│   • ServiceRequests (geospatial, timeline event logs, active truck assignment)  │
│                                                                                 │
│   [Zero-Config Mode: Automatic in-memory MongoDB fallback via mongodb-memory-server]│
└────────────────────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Runtime** | Node.js | `>=22.x` | High-performance asynchronous backend execution |
| **Backend Framework** | Express.js | `^4.21.2` | REST API routes, middleware pipeline, error handling |
| **Database & ODM** | MongoDB + Mongoose | `^8.9.0` | Flexible schema design, schema-level hooks, aggregation pipelines |
| **Embedded Database** | mongodb-memory-server | `^10.1.2` | In-memory MongoDB instance for zero-dependency local runs |
| **Real-Time Communication**| Socket.io | `^4.8.4` | Bi-directional event broadcasting for vehicle GPS and complaints |
| **Authentication & Security**| JWT + bcryptjs | `^9.0.2` / `^2.4.3` | Stateless token auth, 10-round salted password hashing |
| **Frontend Framework** | React + Vite | `^18.3.1` / `^5.4.11` | Reactive component UI with fast HMR and chunked bundling |
| **Geospatial Mapping** | Leaflet + React-Leaflet | `^1.9.4` / `^4.2.1` | Interactive vector maps, custom truck markers, live polylines |
| **Data Visualization** | Recharts | `^2.15.0` | Segregation trends, material composition, landfill lifespan curves |
| **Client UI Icons & Toast** | Lucide React + React Hot Toast| `^0.468.0` / `^2.4.1` | Clean modern iconography and toast feedback |
| **Process Orchestration** | Concurrently | `^9.1.0` | Simultaneous single-command client and server development |

---

## Database Schema & Data Models

The data architecture uses 9 structured Mongoose models with strict validation, indexes, and reference constraints:

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                                   Users                                        │
│  ├──────────────────────────────────────────────────────────────────────────┤  │
│  │ _id             ObjectId (PK)                                            │  │
│  │ name            String (required, trimmed)                               │  │
│  │ email           String (required, unique, lowercase, indexed)            │  │
│  │ password        String (required, bcrypt hashed, select: false)          │  │
│  │ role            Enum: ['admin', 'supervisor', 'operator', 'citizen']     │  │
│  │ phone           String                                                   │  │
│  │ department      String                                                   │  │
│  │ active          Boolean (default: true)                                  │  │
│  └──────────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────┐                ┌────────────────────────────────┐
│            Wards             │                │            Vehicles            │
├──────────────────────────────┤                ├────────────────────────────────┤
│ _id         ObjectId (PK)    │ 1            N │ _id             ObjectId (PK)  │
│ code        String (UQ, W01) │◄───────────────┤ registrationNo  String (UQ)    │
│ name        String           │                │ type            Enum (6 types) │
│ zone        Enum (5 zones)   │                │ capacityTonnes  Number         │
│ population  Number           │                │ fuelType        Enum (3 types) │
│ households  Number           │                │ driverName      String         │
│ areaSqKm    Number           │                │ ward            ObjectId (FK)  │
│ targetSeg   Number (% target)│                │ status          Active/Maint   │
│ lat, lng    Number (depot)   │                │ lastServiceDate Date           │
└──────────────┬───────────────┘                └──────────────┬─────────────────┘
               │                                               │
               │ 1:N                                           │ 1:N
               ▼                                               ▼
┌────────────────────────────────────────────────────────────────────────────────┐
│                                 Collections                                    │
├────────────────────────────────────────────────────────────────────────────────┤
│ _id              ObjectId (PK)                                                 │
│ ward             ObjectId (FK -> Wards, indexed)                               │
│ vehicle          ObjectId (FK -> Vehicles, indexed)                            │
│ date             Date (indexed)                                                │
│ shift            Enum: ['Morning', 'Afternoon', 'Night']                       │
│ wet, dry         Number (tonnes)                                               │
│ hazardous, eWasteNumber (tonnes)                                               │
│ mixed            Number (tonnes)                                               │
│ total            Number (computed automatically via pre-validate hook)         │
│ segregationRate  Number (computed: (segregated / total) * 100)                 │
│ trips, distanceKmNumber, Number                                                │
│ fuelLitres       Number                                                        │
│ recordedBy       ObjectId (FK -> Users)                                        │
└────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────┐                ┌────────────────────────────────┐
│       RecyclingPlants        │                │           Landfills            │
├──────────────────────────────┤                ├────────────────────────────────┤
│ _id            ObjectId (PK) │                │ _id                 ObjectIdPK │
│ code           String (UQ)   │                │ code                String (UQ)│
│ name           String        │                │ name                String     │
│ type           Enum (8 types)│                │ totalCapacityTonnes Number     │
│ capacityTPD    Number        │                │ baseUsedTonnes      Number     │
│ materials      [String]      │                │ leachateTreatment   Boolean    │
│ status         Operational...│                │ methaneCapture      Boolean    │
│ lat, lng       Number        │                │ cells, areaAcres    Number     │
└──────────────┬───────────────┘                └──────────────┬─────────────────┘
               │ 1:N                                           │ 1:N
               ▼                                               ▼
┌──────────────────────────────┐                ┌────────────────────────────────┐
│          PlantLogs           │                │        LandfillEntries         │
├──────────────────────────────┤                ├────────────────────────────────┤
│ _id             ObjectId PK  │                │ _id             ObjectId PK    │
│ plant           ObjectId(FK) │                │ landfill        ObjectId (FK)  │
│ date            Date(indexed)│                │ date            Date (indexed) │
│ inputTonnes     Number       │                │ tonnes          Number (min 0) │
│ processedTonnes Number       │                │ wasteType       Enum (5 types) │
│ recoveredTonnes Number       │                │ vehicle         ObjectId (FK)  │
│ rejectTonnes    Number       │                │ sourceWard      ObjectId (FK)  │
│ downtimeHours   Number       │                │ recordedBy      ObjectId (FK)  │
│ energyKwh       Number       │                └────────────────────────────────┘
└──────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────────────┐
│                               ServiceRequests                                  │
├────────────────────────────────────────────────────────────────────────────────┤
│ _id             ObjectId (PK)                                                  │
│ code            String (unique, e.g., REQ-1001)                                │
│ citizen         ObjectId (FK -> Users, indexed)                                │
│ type            Enum: ['Overflowing bin', 'Missed collection', 'Illegal ...']  │
│ description     String (max 500 chars)                                         │
│ landmark        String (max 120 chars)                                         │
│ lat, lng        Number (geospatial coordinates, required)                      │
│ ward            ObjectId (FK -> Wards, auto-resolved via geographic distance)  │
│ status          Enum: ['Open', 'Dispatched', 'In progress', 'Resolved', '...'] │
│ vehicle         ObjectId (FK -> Vehicles, assigned dispatch unit)              │
│ source          Enum: ['citizen', 'staff', 'simulated']                        │
│ reportedAt      Date (default: Date.now, indexed)                              │
│ dispatchedAt    Date                                                           │
│ arrivedAt       Date                                                           │
│ resolvedAt      Date                                                           │
│ timeline        [ { status: String, note: String, at: Date } ]                 │
└────────────────────────────────────────────────────────────────────────────────┘
```

---

## Key Design Decisions

### 1. Embedded MongoMemoryServer vs. Mandatory MongoDB Installation
**Problem:** Setting up local MongoDB instances with replicas or credentials introduces friction during development, testing, and portfolio reviews.  
**Decision:** The application inspects `process.env.MONGO_URI`. If undefined or connection fails, it programmatically boots `mongodb-memory-server` and triggers an idempotent seeder (`seed.js`). This enables instant single-command evaluation (`npm run dev`) with zero pre-installed database engines.

### 2. Pre-Validate Mongoose Hooks for Segregation Metrics
**Problem:** Calculating total waste and segregation percentages on the client risks data inconsistency and arithmetic discrepancies across reports.  
**Decision:** A Mongoose `pre('validate')` hook on `Collection` schema computes:
$$\text{Segregated} = \text{wet} + \text{dry} + \text{hazardous} + \text{eWaste}$$
$$\text{Total} = \text{Segregated} + \text{mixed}$$
$$\text{Segregation Rate} = \left(\frac{\text{Segregated}}{\text{Total}}\right) \times 100$$
This guarantees that API writes always persist mathematically certified numbers before hitting MongoDB.

### 3. Role-Scoped WebSocket Broadcasting for Citizen Privacy
**Problem:** Staff need full situational awareness of all 15+ vehicles and 100+ requests across the metropolis, but citizens should not be exposed to municipality-wide telemetry or other citizens' complaints.  
**Decision:** The Socket.io engine inspects the connected user's JWT. Staff join the `staff:all` room and receive unfiltered city snapshots. For connected citizens, the server isolates requests matching `citizen._id` and selectively transmits only the vehicle coordinates currently dispatched to their complaints.

### 4. Sequential Promise Queue for Simulation Concurrency
**Problem:** Vehicle location ticks, auto-dispatch triggers, and staff manual complaint resolutions occur concurrently, which could cause race conditions (e.g., two trucks simultaneously dispatched to the same complaint).  
**Decision:** All dispatch and simulation ticks run through a serialized Promise queue (`exclusive()`). If an auto-dispatch cycle is evaluating free trucks, a manual API request waits for the queue promise to resolve before updating the truck status.

### 5. Dual-Stack Proxy Configuration (`127.0.0.1` vs `localhost`)
**Problem:** On Windows with Node 18+, Vite's default dev proxy to `localhost:5000` attempts IPv6 `::1` resolution before IPv4, frequently causing `ECONNRESET` and `AggregateError [ECONNREFUSED]` during backend cold starts.  
**Decision:** Vite is explicitly configured to proxy to IPv4 loopback `http://127.0.0.1:5000` with `changeOrigin: true` on port `3000`, cleanly isolating Vite from Windows NAT port exclusions (e.g., port 5173 falling within Hyper-V's dynamic range `5130–5229`).

---

## Real-Time Fleet Simulation & Dispatch Engine

The simulator (`server/src/services/simulation.js`) replicates an active municipal sanitation fleet:

```
                  ┌───────────────────────────────┐
                  │ Citizen Reports Complaint     │
                  │ (lat, lng, type, landmark)    │
                  └───────────────┬───────────────┘
                                  │
                                  ▼
                     Status: OPEN (in queue)
                                  │
                                  ▼
           ┌─────────────────────────────────────────────┐
           │ Proximity Dispatch Engine (Haversine Matrix)│
           │ Finds nearest idle vehicle in Ward/Depot    │
           └──────────────────────┬──────────────────────┘
                                  │
                                  ▼
           ┌─────────────────────────────────────────────┐
           │ Status: DISPATCHED                          │
           │ Vehicle state: moving_to_site               │
           │ Step interpolation (0.25 km/sec * speed)    │
           └──────────────────────┬──────────────────────┘
                                  │
                          Distance <= 0.05 km
                                  │
                                  ▼
           ┌─────────────────────────────────────────────┐
           │ Status: IN PROGRESS                         │
           │ Vehicle state: collecting                   │
           │ Dwell time: 6 seconds at site               │
           └──────────────────────┬──────────────────────┘
                                  │
                           Collection complete
                                  │
                                  ▼
           ┌─────────────────────────────────────────────┐
           │ Status: RESOLVED                            │
           │ Timeline stamped: arrivedAt & resolvedAt    │
           │ Vehicle state: returning ➔ IDLE             │
           └─────────────────────────────────────────────┘
```

- **Geodesic Calculation:** Precise distances are calculated using the Haversine trigonometric formula:
  $$d = 2R \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right)}\right)$$
- **Configurable Speed Controls:** Municipal controllers (Admin / Supervisor) can dynamically toggle simulation status, set time warp multipliers (`1x`, `2x`, `5x`), or enable synthetic random complaint generation.

---

## Waste Segregation & Material Stream Lifecycle

NagarSwach enforces a closed-loop tracking methodology across 4 distinct operational stages:

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ 1. Ward Pickup  │ ───►  │ 2. Segregation  │ ───►  │ 3. Processing   │ ───►  │ 4. Final Disposal
│                 │       │    Facility     │       │    Plants       │       │    & Landfills  │
│ • Compactor /   │       │ • Wet (Organic) │       │ • Composting    │       │ • Inert Waste   │
│   Tipper Trucks │       │ • Dry (Recycle) │       │ • Bio-CNG       │       │ • Reject Slag   │
│ • Morning Shift │       │ • Hazardous     │       │ • MRF Facility  │       │ • Leachate &    │
│ • Household     │       │ • E-Waste       │       │ • Plastic & WtE │       │   Methane Mon.  │
│   Coverage Log  │       │ • Mixed Residual│       │ • C&D Recycling │       │ • Capacity Left │
└─────────────────┘       └─────────────────┘       └─────────────────┘       └─────────────────┘
```

1. **Generation & Ward Pickup:** Daily shift logs record total households covered, fuel consumed (litres), and trips completed per vehicle.
2. **Weighbridge & Segregation Intake:** Waste streams are weighed into 5 categories. Wards failing to meet the `targetSegregation` (default 80%) trigger supervisory dashboard warnings.
3. **Recovery & Upcycling:** Processing plants log daily raw material input vs. recovered outputs. Material recovery rates ($\frac{\text{Recovered}}{\text{Input}}$) determine plant operational efficiency.
4. **Sanitary Landfill Deposition:** Only unrecoverable process rejects and inert waste reach the sanitary landfill. The system continuously tallies remaining life expectancy based on 30-day moving averages.

---

## Authorization & Role-Based Access Control (RBAC)

The system employs a multi-tiered security perimeter, enforcing access policies on both client UI routing and Express backend endpoints:

```
Incoming Request ──► protect (JWT Verify) ──► authorize(...roles) ──► Ownership Check ──► Controller
```

1. **`protect` Middleware:** Verifies the Bearer token in the `Authorization` header, decodes the user ID, and hydrates `req.user`. Rejects missing, expired, or malformed tokens with `401 Unauthorized`.
2. **`authorize(...roles)` Middleware:** Evaluates whether `req.user.role` matches the permissible role array. Returns `403 Forbidden` on role violations.
3. **Resource Ownership Filter:** For personal resources (such as citizen complaints), endpoints filter queries by `req.user._id`, ensuring citizens never access other citizens' data.
4. **Public Routes:** Registration and login endpoints remain accessible without tokens.

---

### Roles Definition

| Role | Provisioned By | Purpose & Operational Scope |
|---|---|---|
| `CITIZEN` | Self-registered via public portal | Submit sanitation grievances, track dispatched collection vehicles, view personal ticket status |
| `OPERATOR` | Provisioned by Administrator | Field data entry — daily shift segregation tonnages, plant throughput logs, landfill weighbridge dumping tickets |
| `SUPERVISOR`| Provisioned by Administrator | Zonal oversight — ward segregation quotas, fleet allocation, live simulation override, executive alerts review |
| `ADMIN` | Provisioned at database initialization | Full municipal sovereignty — staff lifecycle management, deletion privileges, system configuration |

---

### Unified Role-Based Access Control Matrix

```
+----------------------------------------------------------------------------------------------------+
|                                    ROLE-BASED ACCESS CONTROL MATRIX                                |
+------------------------------------+--------------------------+--------+--------+--------+---------+
| Route / Capability                 | Corresponding UI Page    | CITIZEN|OPERATOR| SUPERV | ADMIN   |
+------------------------------------+--------------------------+--------+--------+--------+---------+
| AUTHENTICATION & PROFILE                                                                           |
| POST   /api/auth/login             | /login                   |   ✓    |   ✓    |   ✓    |   ✓     |
| POST   /api/auth/register          | /login ("Create account")|   ✓    |   ❌   |   ❌   |   ❌    |
| GET    /api/auth/me                | All Protected Pages      |   ✓    |   ✓    |   ✓    |   ✓     |
| PUT    /api/auth/me                | Profile Modal            |   ✓    |   ✓    |   ✓    |   ✓     |
+------------------------------------+--------------------------+--------+--------+--------+---------+
| CITIZEN GRIEVANCE & SERVICE REQUESTS                                                               |
| GET    /api/requests               | /my-requests & /requests |  Own   |  All   |  All   |  All    |
| POST   /api/requests               | /my-requests & /requests |   ✓    |   ✓    |   ✓    |   ✓     |
| PATCH  /api/requests/:id/cancel    | /my-requests & /requests |  Own   |   ✓    |   ✓    |   ✓     |
| PATCH  /api/requests/:id/resolve   | /requests                |   ❌   |   ✓    |   ✓    |   ✓     |
| GET    /api/requests/stats         | /requests & /dashboard   |   ❌   |   ✓    |   ✓    |   ✓     |
+------------------------------------+--------------------------+--------+--------+--------+---------+
| GEOSPATIAL FLEET & SIMULATION                                                                      |
| GET    /api/live/places            | /map (Ward centres/depots|Ward Ctr|  Full  |  Full  |  Full   |
| GET    /api/live                   | /map (Trucks & telemetry)| Scoped |  Full  |  Full  |  Full   |
| POST   /api/live/sim               | /map (Speed & auto toggle|   ❌   |   ❌   |   ✓    |   ✓     |
| POST   /api/live/sim/random        | /map (Synthetic complaint|   ❌   |   ❌   |   ✓    |   ✓     |
+------------------------------------+--------------------------+--------+--------+--------+---------+
| SHIFT COLLECTIONS & SEGREGATION                                                                    |
| GET    /api/collections            | /segregation             |   ❌   |   ✓    |   ✓    |   ✓     |
| POST   /api/collections            | /segregation (Log shift) |   ❌   |   ✓    |   ✓    |   ✓     |
| PUT    /api/collections/:id        | /segregation (Edit entry)|   ❌   |   ✓    |   ✓    |   ✓     |
| DELETE /api/collections/:id        | /segregation (Purge log) |   ❌   |   ❌   |   ❌   |   ✓     |
+------------------------------------+--------------------------+--------+--------+--------+---------+
| WARDS & INFRASTRUCTURE                                                                             |
| GET    /api/wards                  | /wards                   |   ❌   |  Read  |  Read  |   ✓     |
| PUT    /api/wards/:id              | /wards (Update target)   |   ❌   |   ❌   |   ✓    |   ✓     |
| POST   /api/wards, DELETE :id      | /wards (Create/Delete)   |   ❌   |   ❌   |   ❌   |   ✓     |
+------------------------------------+--------------------------+--------+--------+--------+---------+
| FLEET VEHICLES & DRIVERS                                                                           |
| GET    /api/vehicles               | /fleet                   |   ❌   |  Read  |  Read  |   ✓     |
| PUT    /api/vehicles/:id           | /fleet (Assign driver)   |   ❌   |   ❌   |   ✓    |   ✓     |
| POST   /api/vehicles, DELETE :id   | /fleet (Add/Retire truck)|   ❌   |   ❌   |   ❌   |   ✓     |
+------------------------------------+--------------------------+--------+--------+--------+---------+
| RECYCLING PLANTS & THROUGHPUT                                                                      |
| GET    /api/plants, /plants/:id    | /plants & /plants/:id    |   ❌   |  Read  |  Read  |   ✓     |
| POST   /api/plants/:id/logs        | /plants/:id (Daily input)|   ❌   |   ✓    |   ✓    |   ✓     |
| POST   /api/plants, PUT/DELETE :id | /plants (Facility config)|   ❌   |   ❌   |   ✓    |   ✓ (Del) |
+------------------------------------+--------------------------+--------+--------+--------+---------+
| SANITARY LANDFILLS & WEIGHBRIDGE                                                                   |
| GET    /api/landfills, :id         | /landfills & :id         |   ❌   |  Read  |  Read  |   ✓     |
| POST   /api/landfills/:id/entries  | /landfills/:id (Dump log)|   ❌   |   ✓    |   ✓    |   ✓     |
| POST   /api/landfills, PUT/DEL :id | /landfills (Config)      |   ❌   |   ❌   |   ✓    |   ✓ (Del) |
+------------------------------------+--------------------------+--------+--------+--------+---------+
| EXECUTIVE ANALYTICS, REPORTS & USERS                                                               |
| GET    /api/analytics/overview     | /dashboard               |   ❌   |  Read  |   ✓    |   ✓     |
| GET    /api/analytics/alerts       | /dashboard               |   ❌   |  Read  |   ✓    |   ✓     |
| GET    /api/analytics/report       | /reports                 |   ❌   |   ❌   |   ✓    |   ✓     |
| GET / POST / PUT / DELETE /api/users| /users                   |   ❌   |   ❌   |   ❌   |   ✓     |
+------------------------------------+--------------------------+--------+--------+--------+---------+

Legend:
✓        = Full Access Allowed
Own      = Scoped strictly to the logged-in user's personal records
Read     = View-only dashboard privileges (no create/update/delete permissions)
Ward Ctr = Citizens receive only public ward centre geocoordinates, not internal depot or plant locations
Scoped   = Real-time GPS stream transmits only the vehicle actively resolving the citizen's complaint
❌       = Access Blocked (HTTP 403 Forbidden / Route Guard Redirect)
```

---

### How Middleware Chains Work in Code

```javascript
// server/src/middleware/auth.js
export function protect(req, _res, next) {
  const token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : null;
  if (!token) throw httpError(401, 'Authentication token required');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    throw httpError(401, 'Invalid or expired session');
  }
}

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw httpError(403, 'You do not have permission to perform this action');
    }
    next();
  };
}

// Example 1: Open to all authenticated municipal staff
router.get('/api/analytics/overview', protect, authorize('admin', 'supervisor', 'operator'), getOverview);

// Example 2: Administrative operations (User Provisioning, System Deletions)
router.post('/api/users', protect, authorize('admin'), createUser);

// Example 3: Scoped citizen ownership validation
router.patch('/api/requests/:id/cancel', protect, async (req, res) => {
  const request = await ServiceRequest.findById(req.params.id);
  if (req.user.role === 'citizen' && String(request.citizen) !== String(req.user._id)) {
    throw httpError(403, 'You can only cancel your own service requests');
  }
  // Proceed with cancellation...
});
```

---

## WebSocket Event Architecture (Socket.io)

```
┌───────────────────┐               ┌───────────────────┐               ┌───────────────────┐
│   Client (Staff)  │               │    NagarSwach     │               │  Client (Citizen) │
│    Control Room   │               │   Socket Engine   │               │     Mobile UI     │
└─────────┬─────────┘               └─────────┬─────────┘               └─────────┬─────────┘
          │                                   │                                   │
          │ connect (with JWT token)          │                                   │
          ├──────────────────────────────────►│                                   │
          │ joins: staff:all, staff:ctrl      │                                   │
          │                                   │ connect (with JWT token)          │
          │                                   │◄──────────────────────────────────┤
          │                                   │ joins: user:{id}, role:citizen    │
          │                                   │                                   │
          │                                   │ ─── Citizen posts grievance ────► │
          │                                   │                                   │
          │ ◄── event: "request:new" ────────┤ ◄── event: "request:new" ─────────┤
          │                                   │                                   │
          │ ◄── event: "live:snapshot" ──────┤                                   │
          │     (all 15 trucks, citywide)     │                                   │
          │                                   │ ◄── event: "live:snapshot" ───────┤
          │                                   │     (ONLY assigned truck)         │
          │                                   │                                   │
          │ ◄── event: "request:dispatched" ─┤ ◄── event: "request:dispatched" ──┤
          │ ◄── event: "request:arrived" ────┤ ◄── event: "request:arrived" ─────┤
          │ ◄── event: "request:resolved" ───┤ ◄── event: "request:resolved" ────┤
```

### Event Reference Catalog

| Event Name | Emitter | Target Audience | Payload Description |
|---|---|---|---|
| `live:snapshot` | Server Simulator (1 Hz) | `staff:all` (full) / `user:{id}` (scoped)| Updated vehicle coordinates, heading, speed, and active complaints |
| `request:new` | Server (`requests.js`)| `staff:all` + `user:{citizenId}` | New service request created with geocoordinates and category |
| `request:dispatched`| Simulator Dispatcher | `staff:all` + `user:{citizenId}` | Vehicle assigned; includes estimated arrival and truck registration |
| `request:arrived` | Simulator Dispatcher | `staff:all` + `user:{citizenId}` | Vehicle arrived on site; begins dwell time countdown |
| `request:resolved`| Simulator / Operator | `staff:all` + `user:{citizenId}` | Complaint resolved; includes resolution notes and timestamp |
| `alert:new` | Stats Engine | `staff:controllers` | System alerts: Low segregation rate, plant downtime, landfill overload |

---

## Analytics, ESG & Municipal Reporting

The platform features an enterprise analytics suite (`/api/analytics`) powered by MongoDB aggregation pipelines:

1. **Diversion Rate Index:** Calculates the percentage of total collected waste diverted away from landfills into circular processing plants (Composting, Biomethanation, MRF, Plastic Recycling):
   $$\text{Diversion Rate (\%)} = \left(\frac{\text{Total Processed at Recycling Plants}}{\text{Total Collected Waste}}\right) \times 100$$
2. **Estimated Carbon / GHG Abatement:** Quantifies greenhouse gas reductions achieved by diverting organic wet waste from anaerobic landfill decomposition into aerobic composters and Bio-CNG units.
3. **Ward Cleanliness Leaderboard:** Ranks municipal wards based on target segregation compliance, average complaint resolution times, and collection frequency.
4. **Landfill Depletion Projection:** Forecasts the exact date of landfill capacity exhaustion by combining current volumetric waste density with rolling daily disposal rates.

---

## API Documentation

All API routes are prefixed with `/api`. Protected routes require the header:  
`Authorization: Bearer <JWT_ACCESS_TOKEN>`

### Authentication Endpoints

#### 1. User Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "supervisor@cleancity.gov",
  "password": "super123",
  "role": "supervisor"
}
```
**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "673f1011a0e882b4a539a2b1",
    "name": "Rakesh Patil",
    "email": "supervisor@cleancity.gov",
    "role": "supervisor",
    "department": "Zonal Operations"
  }
}
```

#### 2. Citizen Registration
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Amit Deshmukh",
  "email": "amit@example.com",
  "password": "securePassword123",
  "phone": "+91 98220 54321"
}
```

---

### Service Requests & Citizen Grievance

#### 3. Log a Complaint
```http
POST /api/requests
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "type": "Overflowing bin",
  "description": "Public bin near bus stop #4 has been overflowing for 2 days",
  "landmark": "Opposite Sarasbaug Garden Gate",
  "lat": 18.502,
  "lng": 73.858
}
```
**Response (201 Created):**
```json
{
  "_id": "673f1245a0e882b4a539a302",
  "code": "REQ-1014",
  "type": "Overflowing bin",
  "status": "Open",
  "lat": 18.502,
  "lng": 73.858,
  "landmark": "Opposite Sarasbaug Garden Gate",
  "ward": {
    "_id": "673f1011a0e882b4a539a2d4",
    "code": "W04",
    "name": "Gandhi Chowk"
  },
  "timeline": [
    {
      "status": "Open",
      "note": "Request received",
      "at": "2026-11-22T02:30:00.000Z"
    }
  ]
}
```

#### 4. Resolve Complaint (Staff Only)
```http
PATCH /api/requests/673f1245a0e882b4a539a302/resolve
Authorization: Bearer <TOKEN>
```

---

### Live Map & Fleet Control

#### 5. Fetch Fixed Places (Wards, Plants, Landfills)
```http
GET /api/live/places
Authorization: Bearer <TOKEN>
```

#### 6. Update Simulation Settings (Admin / Supervisor)
```http
POST /api/live/sim
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "running": true,
  "speed": 2,
  "autoRequests": true
}
```

---

### Waste Collection & Segregation

#### 7. Record Ward Daily Shift Collection
```http
POST /api/collections
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "ward": "673f1011a0e882b4a539a2d4",
  "vehicle": "673f1011a0e882b4a539a2f1",
  "date": "2026-11-22",
  "shift": "Morning",
  "wet": 14.5,
  "dry": 9.2,
  "hazardous": 0.4,
  "eWaste": 0.2,
  "mixed": 2.1,
  "trips": 3,
  "distanceKm": 42.5,
  "fuelLitres": 11.8,
  "housesCovered": 1250
}
```
*Note: Total tonnage (`26.4`) and Segregation Rate (`92.0%`) are automatically computed and persisted.*

---

## Local Setup & Installation

### Prerequisites
- **Node.js**: Version `22.x` or higher installed ([Download Node.js](https://nodejs.org/))
- **MongoDB** *(Optional)*: If you do not have MongoDB running locally, NagarSwach automatically starts an in-memory database instance on boot.

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/NagarSwach.git
cd NagarSwach
```

### 2. Configure Environment Variables
Copy the example environment configuration into `server/.env`:
```bash
cp server/.env.example server/.env
```

Open `server/.env` and configure your settings:
```env
PORT=5000
# Leave MONGO_URI blank or point to local/cloud MongoDB:
# MONGO_URI=mongodb://127.0.0.1:27017
# DB_NAME=nagarswach
JWT_SECRET=super-secret-jwt-key-replace-in-production
```
> If `MONGO_URI` is omitted or local MongoDB is unavailable, the application starts `mongodb-memory-server` automatically!

### 3. Install All Dependencies
The project uses npm workspaces to install root, backend, and frontend dependencies in one step:
```bash
npm run install:all
```

### 4. Start the Application
Run both the Express API and the Vite React client concurrently:
```bash
npm run dev
```

Output:
```text
[server] [db] In-memory MongoDB started at: mongodb://127.0.0.1:58492/nagarswach
[server] [seed] Database seeded with Pune municipal grid
[server] [socket] Socket.io real-time engine initialized
[server] [api] NagarSwach API listening on http://localhost:5000
[client]   VITE v5.4.21 ready in 320 ms
[client]   ➜  Local:   http://localhost:3000/
```

Open your browser at:  
👉 **`http://localhost:3000`**

---

## Project Structure

```
├── package.json                   # Root orchestrator (npm workspaces & concurrently)
├── README.md                      # Comprehensive system documentation
│
├── server/                        # Express + Node.js Backend
│   ├── package.json
│   ├── .env.example               # Backend configuration template
│   └── src/
│       ├── index.js               # HTTP server, socket initialization, DB connection
│       ├── db.js                  # Mongoose connection manager
│       ├── localMongo.js          # In-memory MongoDB fallback engine
│       ├── socket.js              # Socket.io room handlers & real-time broadcasting
│       ├── seed.js                # Idempotent Pune municipal dataset seeder
│       ├── utils.js               # Async handler, math clamp/round, HTTP errors
│       ├── middleware/
│       │   └── auth.js            # JWT verification & RBAC authorize() middleware
│       ├── models/
│       │   ├── User.js            # User model with bcrypt pre-save hash
│       │   ├── Ward.js            # Municipal wards, depots & targets
│       │   ├── Vehicle.js         # Fleet trucks, fuel types, capacities
│       │   ├── Collection.js      # Shift collection with auto-computed segregation rate
│       │   ├── RecyclingPlant.js  # Circular processing facilities
│       │   ├── PlantLog.js        # Daily plant inputs, throughput, and kWh
│       │   ├── Landfill.js        # Landfill design capacity & environmental controls
│       │   ├── LandfillEntry.js   # Weighbridge disposal tickets
│       │   └── ServiceRequest.js  # Citizen complaints, GPS coordinates, event timelines
│       ├── routes/
│       │   ├── auth.js            # Login, register, profile updates
│       │   ├── analytics.js       # Executive summaries, diversion rates, alerts
│       │   ├── requests.js        # Citizen grievance CRUD & status updates
│       │   ├── live.js            # Live simulation controls & snapshot polling
│       │   ├── collections.js     # Waste intake logging & queries
│       │   ├── plants.js          # Processing plant telemetry
│       │   ├── landfills.js       # Landfill records & capacity metrics
│       │   ├── wards.js           # Ward target management
│       │   ├── vehicles.js        # Fleet management
│       │   ├── users.js           # Admin user management
│       │   └── crud.js            # Reusable generic CRUD route generator
│       └── services/
│           ├── simulation.js      # Autonomous GPS simulation & dispatch state machine
│           └── stats.js           # Complex aggregation pipelines for reporting
│
└── client/                        # React 18 + Vite Frontend
    ├── package.json
    ├── vite.config.js             # Dev server (:3000), reverse proxy, chunk split
    ├── index.html                 # HTML entry point
    └── src/
        ├── main.jsx               # Application bootstrap
        ├── App.jsx                # Route declarations & role Guard wrapper
        ├── api.js                 # Axios instance with JWT interceptors
        ├── context/
        │   ├── AuthContext.jsx    # Authentication & active session state
        │   └── SocketContext.jsx  # Socket.io connection & real-time telemetry feed
        ├── components/
        │   ├── Layout.jsx         # Sidebar navigation, top bar, user status
        │   ├── Modal.jsx          # Reusable accessible dialog modals
        │   └── Map/               # Leaflet map components & custom truck markers
        ├── pages/
        │   ├── Login.jsx          # Login & citizen self-registration
        │   ├── Dashboard.jsx      # Role-tailored operational KPIs & quick links
        │   ├── LiveMapPage.jsx    # Real-time GPS tracking & simulation controls
        │   ├── Requests.jsx       # Staff grievance dispatch queue
        │   ├── MyRequests.jsx     # Citizen grievance tracking & complaint filing
        │   ├── Segregation.jsx    # Daily waste stream logging & trend charts
        │   ├── Wards.jsx          # Ward targets & population metrics
        │   ├── Fleet.jsx          # Sanitation vehicle maintenance & driver roster
        │   ├── Plants.jsx         # Circular processing plant overview
        │   ├── PlantDetail.jsx    # Daily plant throughput & recovery rate curves
        │   ├── Landfills.jsx      # Landfill capacity status & remaining life gauge
        │   ├── LandfillDetail.jsx # Weighbridge entries & cell monitoring
        │   ├── Reports.jsx        # Executive sustainability & carbon abatement reports
        │   └── Users.jsx          # Municipal staff directory & role assignment
        └── utils/
            └── access.js          # Client-side permission tables & home page resolver
```

---

## Production Build & Deployment

### 1. Unified Single-Port Production Mode
NagarSwach is designed so that the Express backend can directly serve the compiled React SPA in production from a single port:

```bash
# 1. Build optimized client bundles (outputs to client/dist)
npm run build

# 2. Launch production server
npm start
```
The Express server automatically detects `client/dist` and serves `index.html` for all non-API paths.

### 2. Manual Chunk Splitting
The production Vite build is pre-configured with rollup chunk optimization in [client/vite.config.js](client/vite.config.js) to keep initial asset downloads small and enable browser caching:
- `react`: `react`, `react-dom`, `react-router-dom` (~53 kB gzipped)
- `charts`: `recharts` (~113 kB gzipped)
- `map`: `leaflet`, `react-leaflet` (~45 kB gzipped)
