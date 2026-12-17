# Private Property Rental

A full-stack property rental application with a React/Vite frontend and an Express/MongoDB backend, kept in separate `frontend/` and `backend/` folders.

## Requirements

- Node.js 18+
- MongoDB Community Server running locally (`127.0.0.1:27017`), or a MongoDB Atlas connection string

## Configure and install

Configure the backend environment:

```powershell
cd backend
Copy-Item .env.example .env
```

Set `MONGODB_URI` and a long random `JWT_SECRET` in `backend/.env`. Keep this file private.

Install dependencies in each application folder:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
cd ..\backend
npm install
```

Seed MongoDB with curated rental properties, sample reviews, bookings, and demo accounts:

```powershell
cd backend
npm run seed
```

Demo accounts created by `npm run seed`:
- **Host:** `host@ppr.com` / `Password123!`
- **Renter (Guest):** `guest@ppr.com` / `Password123!`

## Run the application

Start the backend and frontend in separate terminals:

```powershell
cd backend
npm run dev
```

```powershell
cd frontend
npm run dev
```

Open the Vite URL shown in the frontend terminal (normally `http://localhost:5173`). The backend health check is `http://localhost:5000/api/health`.

Build and lint the frontend from `frontend/`:

```powershell
npm run build
npm run lint
```

## API endpoints

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/health` | No | API and MongoDB health status |
| POST | `/api/auth/signup` | No | Register and receive JWT |
| POST | `/api/auth/login` | No | Login and receive JWT |
| GET | `/api/auth/me` | Yes | Current user |
| PATCH | `/api/auth/profile` | Yes | Update name, phone, and bio |
| PATCH | `/api/auth/password` | Yes | Change password |
| GET | `/api/auth/favorites` | Yes | List saved properties |
| POST | `/api/auth/favorites/:listingId` | Yes | Toggle saved property |
| GET | `/api/listings` | No | Browse/search/filter/sort properties |
| GET | `/api/listings/mine` | Yes | View own listings with booking stats |
| GET | `/api/listings/:id` | No | Property details, reserved dates, and reviews |
| POST | `/api/listings` | Yes | Create listing with up to 5 images |
| PATCH | `/api/listings/:id` | Owner | Update listing details, availability, or images |
| DELETE | `/api/listings/:id` | Owner | Delete a listing |
| POST | `/api/listings/:id/reviews` | Yes | Add or update a property review |
| POST | `/api/bookings` | Yes | Request a booking with conflict check & pricing |
| GET | `/api/bookings/mine` | Yes | View own booking requests |
| GET | `/api/bookings/host` | Yes | View incoming requests for owned properties |
| PATCH | `/api/bookings/:id/status` | Owner | Confirm or decline a pending booking |
| PATCH | `/api/bookings/:id/cancel` | Guest | Cancel an upcoming booking |
| POST | `/api/contact` | No | Save contact message |
