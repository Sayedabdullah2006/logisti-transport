# LOGISTI - منصة دليل النقل التفاعلي

> Front-end Angular application for the LOGISTI interactive transport directory platform.
> **This is a UI-only implementation with mock data. No backend API integration.**

---

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
ng serve --open

# Build for production
ng build --configuration=production
```

The app runs at `http://localhost:4200/`

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Angular 21 (standalone components) |
| Language | TypeScript (strict mode) |
| Styling | SCSS with CSS custom properties |
| Font | IBM Plex Sans Arabic |
| Direction | RTL (right-to-left) |
| External deps | None (no Bootstrap, Material, or Tailwind) |

---

## Project Structure

```
src/
├── app/
│   ├── app.ts                    # Root component (navigation + routing)
│   ├── app.html                  # App shell (header, content, footer)
│   ├── app.scss                  # Global layout styles
│   ├── app.config.ts             # Angular app configuration
│   ├── models/
│   │   └── index.ts              # ** Shared interfaces & constants **
│   └── components/
│       ├── transport-directory-page/   # Carrier directory + search
│       ├── create-transport-request/   # Multi-step request form
│       ├── my-transport-requests/      # Shipper's request management
│       ├── carrier-dashboard/          # Carrier's operations dashboard
│       ├── admin-dashboard/            # Admin monitoring & management
│       ├── registration-page/          # User registration (shipper/carrier)
│       └── user-profile/              # Profile & settings management
├── environments/
│   ├── environment.ts            # Development config
│   └── environment.prod.ts       # Production config
├── styles.scss                   # Global CSS variables (design tokens)
└── index.html                    # RTL setup + Google Fonts
```

---

## Components Overview

### 1. Transport Directory (`transport-directory-page`)
- Hero banner with search bar
- Filters: transport type, region, checkboxes (online requests, tracking)
- Carrier cards grid with ratings, badges, transport types
- Carrier detail modal (license, regions, features, contact)
- Send request modal (shipment form)

### 2. Create Transport Request (`create-transport-request`)
**User Stories:** US 2.1 - 2.5
- 3-step wizard with progress indicator
- Step 1: Shipment data (type, weight, volume, attachments)
- Step 2: Route and timing (origin, destination, dates, flexibility)
- Step 3: Review and confirm summary

### 3. My Transport Requests (`my-transport-requests`)
**User Stories:** US 3.1 - 6.3
- Tab filtering by status (7 states including cancelled)
- Request table with status badges and offer indicators
- Detail modal with 4 sub-tabs: Info, Offers, Tracking, Actions
- Offers: sortable comparison table, accept/reject, chat/negotiation
- Tracking: 6-step execution timeline, vehicle/driver info
- Actions: edit, cancel, confirm delivery, rate carrier (5 criteria), report issue

### 4. Carrier Dashboard (`carrier-dashboard`)
**User Stories:** US 8.1 - 12.2
- KPI cards (new requests, in-progress, completed, avg rating)
- New Requests: filterable, expiry timer, offer submission
- My Offers: table with edit, accept/reject notifications
- Accepted Orders: 6-step status progress, vehicle/driver input, delivery confirmation
- Ratings: average with star distribution chart, per-order ratings

### 5. Admin Dashboard (`admin-dashboard`)
**User Stories:** US 13.1 - 15.2
- KPI cards with trend indicators
- Carrier Management: pending review, active, suspended
- Order Monitoring: stats bar, orders table, KPIs
- Complaints: table with detail modal and resolve actions
- Content Management: transport categories and regions

### 6. Registration (`registration-page`)
**User Stories:** US 1.1, 1.2, 7.1 - 7.3
- Role selector (shipper vs carrier)
- Shipper flow (3 steps): basic info, document upload, review
- Carrier flow (4 steps): basic info, license + regions, fleet management, review

### 7. User Profile (`user-profile`)
**User Stories:** US 1.3
- Profile header with avatar, role badge, status
- Tabs: basic info, documents, notification settings, fleet (carrier only)

---

## Design System

All design tokens are in `src/styles.scss`:

```scss
--color-primary: #1B8354;         // Brand green
--color-primary-dark: #166A45;
--color-primary-light: #e8f5ee;
--color-success: #067647;
--color-error: #D92D20;
--color-warning: #DC6803;
--color-info: #1570EF;
```

Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64px
Border radius: 4, 8, 12px
Typography: `--font-size-xs` (12px) through `--font-size-4xl` (28px)

---

## Developer Guide: Backend Integration

### Step 1: Create API Services

```
src/app/services/
├── auth.service.ts          # Login, register, token management
├── carrier.service.ts       # Carrier CRUD, search, ratings
├── request.service.ts       # Transport requests CRUD
├── offer.service.ts         # Offer CRUD, accept/reject
├── tracking.service.ts      # Execution status updates
├── admin.service.ts         # Admin operations
├── notification.service.ts  # Push notifications
└── upload.service.ts        # File upload handling
```

Example:

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { TransportRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class RequestService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiBaseUrl}/requests`;

  getAll() {
    return this.http.get<TransportRequest[]>(this.baseUrl);
  }

  getById(id: string) {
    return this.http.get<TransportRequest>(`${this.baseUrl}/${id}`);
  }

  create(data: Partial<TransportRequest>) {
    return this.http.post<TransportRequest>(this.baseUrl, data);
  }

  cancel(id: string, reason: string) {
    return this.http.post(`${this.baseUrl}/${id}/cancel`, { reason });
  }
}
```

### Step 2: Replace Mock Data

Each component has mock data as class properties. Replace with service calls:

```typescript
// Before (mock):
carriers: Carrier[] = [ { id: 1, name: '...', ... } ];

// After (API):
private carrierService = inject(CarrierService);
carriers = signal<Carrier[]>([]);

ngOnInit() {
  this.carrierService.getAll().subscribe(data => this.carriers.set(data));
}
```

### Step 3: Add Authentication

```typescript
// app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';

export const appConfig = {
  providers: [
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
```

### Step 4: Add Routing

```typescript
// app.routes.ts
export const routes: Routes = [
  { path: '', component: TransportDirectoryPage },
  { path: 'create-request', component: CreateTransportRequest },
  { path: 'my-requests', component: MyTransportRequests, canActivate: [authGuard] },
  { path: 'carrier', component: CarrierDashboard, canActivate: [carrierGuard] },
  { path: 'admin', component: AdminDashboard, canActivate: [adminGuard] },
  { path: 'register', component: RegistrationPage },
  { path: 'profile', component: UserProfile, canActivate: [authGuard] },
];
```

### Step 5: Environment Config

Update `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'https://your-api-server.com/api/v1',
  authEnabled: true,
};
```

---

## API Endpoints Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login |
| POST | `/auth/verify-email` | Email verification |

### Carriers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/carriers` | List carriers (with filters) |
| GET | `/carriers/:id` | Carrier details |
| GET | `/carriers/:id/ratings` | Carrier ratings |

### Transport Requests
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/requests` | List requests |
| POST | `/requests` | Create request |
| PATCH | `/requests/:id` | Update request |
| POST | `/requests/:id/cancel` | Cancel request |
| POST | `/requests/:id/confirm-delivery` | Confirm delivery |
| POST | `/requests/:id/rate` | Rate carrier |
| POST | `/requests/:id/report` | Report issue |

### Offers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/requests/:id/offers` | List offers |
| POST | `/requests/:id/offers` | Submit offer |
| PATCH | `/offers/:id` | Update offer |
| POST | `/offers/:id/accept` | Accept offer |

### Tracking
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/requests/:id/status` | Update status |
| POST | `/requests/:id/vehicle` | Set vehicle info |
| GET | `/requests/:id/timeline` | Get timeline |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/requests/:id/chat/:offerId` | Get messages |
| POST | `/requests/:id/chat/:offerId` | Send message |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/carriers/pending` | Pending registrations |
| POST | `/admin/carriers/:id/approve` | Approve carrier |
| POST | `/admin/carriers/:id/suspend` | Suspend carrier |
| GET | `/admin/orders` | All orders |
| GET | `/admin/complaints` | All complaints |
| POST | `/admin/complaints/:id/resolve` | Resolve complaint |
| GET | `/admin/kpis` | Dashboard KPIs |

### Profile
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/profile` | Get profile |
| PATCH | `/profile` | Update profile |
| POST | `/profile/documents` | Upload document |
| GET | `/profile/fleet` | Get fleet |
| POST | `/profile/fleet` | Add vehicle |

---

## Shared Models

All TypeScript interfaces are in `src/app/models/index.ts`:

```typescript
import {
  Carrier,
  TransportRequest,
  CarrierOffer,
  VehicleInfo,
  RatingCriteria,
  SAUDI_REGIONS,
  TRANSPORT_TYPES,
  EXECUTION_STEPS,
} from '../models';
```

---

## Database Schema

The complete MySQL schema is at `database/schema.sql` (871 lines). It includes:

- **22 tables** covering all platform entities
- **3 views** for carrier directory, request summaries, and admin KPIs
- **Seed data** for Saudi regions (13), transport types (8), shipment types (11)
- **IdentityServer4 integration** - no auth tables, users linked via `identity_user_id`
- Proper foreign keys, indexes, soft delete, and audit timestamps

```bash
# Import to MySQL
mysql -u root -p < database/schema.sql
```

Tables overview:
| Category | Tables |
|----------|--------|
| Lookups | `regions`, `transport_types`, `shipment_types` |
| Users | `users`, `companies`, `documents` |
| Carriers | `carrier_licenses`, `carrier_regions`, `carrier_transport_types`, `carrier_settings`, `vehicles`, `vehicle_features` |
| Requests | `transport_requests`, `request_attachments`, `offers`, `chat_messages` |
| Execution | `execution_status_updates`, `request_vehicle_assignments`, `delivery_confirmations` |
| Feedback | `ratings`, `complaints`, `complaint_evidence` |
| System | `notification_settings`, `notifications`, `carrier_suspensions`, `carrier_badge_history` |

---

## Key Files to Modify

| Task | Files |
|------|-------|
| Change design tokens | `src/styles.scss` |
| Add routing | Create `src/app/app.routes.ts` |
| Add API services | Create `src/app/services/*.ts` |
| Update API URL | `src/environments/environment.ts` |
| Add auth interceptor | Create `src/app/interceptors/auth.interceptor.ts` |
| Modify shared types | `src/app/models/index.ts` |

---

## Notes

1. All labels are in Arabic. Do not change without consulting the product team.
2. RTL layout enforced via `dir="rtl"` on `<html>`.
3. Mock data is in component class properties. Search for `= [` to find them.
4. File uploads are visual only. Implement with `FormData`.
5. Notifications are mocked. Use WebSocket/SSE for real-time.
6. Each component is standalone. No shared NgModule needed.
