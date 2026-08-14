# SPEC.md — BookIT: Salon Booking Website

## 1. Overview

**Product name:** BookIT
**One-liner:** A web app that lets salons manage their services and staff, and lets customers discover salons, view availability, and book appointments online in real time.

**Problem statement:** Independent salons rely on phone calls, walk-ins, or generic scheduling tools that aren't built for the salon workflow (multi-service bookings, staff-specific skills, variable service durations, no-show deposits). Customers want a fast, mobile-friendly way to see real availability and book without calling.

**Target users:**
- **Customers** — book, reschedule, or cancel appointments; manage their profile and booking history.
- **Salon staff (stylists/technicians)** — view their schedule, mark availability, see client/service details per booking.
- **Salon admin/owner** — manage salon profile, services, pricing, staff, working hours, and view bookings/reports.

## 2. Goals & Success Metrics

| Goal | Metric | Target (90 days post-launch) |
|---|---|---|
| Reduce no-shows | No-show rate | < 8% (from ~20% phone-booking baseline) |
| Increase booking conversion | Visit → booking completion rate | > 25% |
| Reduce admin overhead | Time spent on phone scheduling | -50% |
| Adoption | Active salons on platform | 20 salons in first quarter |

## 3. Scope — MVP Features

### 3.1 Customer-facing
- Browse/search salons by location, name, or service category
- View salon profile: services, prices, durations, staff, photos, reviews, hours
- View real-time staff availability by service and date
- Book an appointment (select service → staff → time slot → confirm)
- Guest checkout (email/phone) + optional account creation
- Email/SMS booking confirmation and reminder (24h before)
- Cancel or reschedule a booking (subject to salon's cancellation policy)
- Leave a rating/review after a completed appointment

### 3.2 Salon admin-facing
- Salon onboarding: profile, address, hours, photos
- Manage service catalog (name, description, duration, price, category)
- Manage staff (profile, assigned services, working hours, time off)
- Calendar view of all bookings (day/week) per staff member
- Manually create/edit/cancel a booking (walk-ins, phone bookings)
- Booking status management: confirmed, completed, cancelled, no-show
- Basic dashboard: bookings today, revenue this week, upcoming appointments

### 3.3 Platform / system
- Authentication (customers, staff, admin) with role-based access control
- Notification system (email required; SMS as stretch goal)
- Conflict-free scheduling engine (no double-booking a staff member)
- Timezone-aware scheduling per salon location

## 4. Out of Scope (MVP)

- Payments / deposits / online checkout (phase 2)
- Multi-location chains under one admin account (phase 2)
- Loyalty programs / gift cards
- Native mobile apps (mobile-responsive web only)
- Marketplace-wide search across cities (single-salon deep links only at MVP)

## 5. User Stories (sample, MVP)

- As a **customer**, I can search for a salon and see the next available slot for a specific service, so I can book quickly without calling.
- As a **customer**, I receive a confirmation and a reminder before my appointment, so I don't forget.
- As a **stylist**, I can see my day's schedule with client name, service, and duration, so I can prepare between appointments.
- As a **salon admin**, I can block off time (lunch, vacation) for a staff member, so they aren't booked during that time.
- As a **salon admin**, I can view which bookings are pending vs. confirmed vs. cancelled, so I can manage the day's operations.

## 6. Data Model (high level)

- **User** (id, name, email, phone, role: customer/staff/admin, salon_id?)
- **Salon** (id, name, address, timezone, hours, owner_id)
- **Service** (id, salon_id, name, description, duration_minutes, price, category)
- **StaffService** (staff_id, service_id) — which staff can perform which service
- **Availability** (staff_id, day_of_week/date, start_time, end_time, is_exception)
- **Booking** (id, customer_id, salon_id, staff_id, service_id, start_time, end_time, status, created_at)
- **Review** (id, booking_id, rating, comment, created_at)

## 7. Non-Functional Requirements

- **Performance:** availability lookups return in < 500ms p95
- **Reliability:** booking creation must be atomic — no double-booked slots (use DB-level locking/transactions)
- **Accessibility:** WCAG 2.1 AA on customer-facing booking flow
- **Responsive:** mobile-first; booking flow usable on a 375px viewport
- **Security:** RBAC enforced server-side on every admin/staff endpoint; PII (customer contact info) encrypted at rest
- **Availability:** 99.5% uptime target for booking flow

## 8. Tech Stack (proposed)

- **Frontend:** React (Next.js), TypeScript, Tailwind CSS
- **Backend:** Node.js (NestJS or Express), TypeScript
- **Database:** PostgreSQL (relational integrity for scheduling)
- **Auth:** JWT-based sessions, role claims for RBAC
- **Notifications:** Email via transactional provider (e.g., Resend/SendGrid); SMS stretch via Twilio
- **Infra:** Containerized (Docker), CI/CD via GitHub Actions

## 9. Open Questions

- Do salons need per-service cancellation policies, or one policy per salon?
- Should double-booking ever be allowed (e.g., color processing overlap)?
- What's the minimum notice period for cancellation/reschedule?

## 10. Milestones

1. **M1 — Core booking flow:** salon profile, services, availability engine, customer booking (no auth)
2. **M2 — Accounts & admin:** auth, RBAC, admin dashboard, staff schedule management
3. **M3 — Notifications & polish:** email confirmations/reminders, reviews, cancellations/reschedule
4. **M4 — Hardening:** load testing, accessibility audit, analytics/reporting
