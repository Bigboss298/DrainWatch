# DrainWatch — Project Instructions

## 1. Project Overview

**Product:** DrainWatch  
**Tagline:** Report. Recover. Restore.  
**Category:** Environmental Technology / Climate Resilience / Circular Economy.

DrainWatch is a community-powered environmental intelligence and waste recovery platform connecting residents, environmental coordinators, recycling agencies, and cleanup organisations.

It enables communities to report environmental problems, coordinate interventions, recover recyclable materials, and measure verified environmental impact.

### Core Workflow

**Report → Verify → Connect → Recover → Measure**

1. Residents report environmental incidents.
2. Coordinators review and verify submitted reports.
3. Eligible waste incidents become recovery opportunities.
4. Approved recycling agencies discover and accept cleanup assignments.
5. Agencies carry out cleanup operations and submit evidence.
6. Coordinators verify completed interventions and recovered materials.
7. Verified records contribute to environmental impact statistics.

The platform must connect environmental reporting to actual interventions and measurable outcomes. It should not become just another incident reporting dashboard.

---

## 2. Existing Project State

**IMPORTANT: DrainWatch already has a substantial frontend implementation. This project is not starting from scratch.**

The existing repository currently contains a React/TypeScript frontend built with Vite.

The frontend has one initial Git commit, and its setup instructions are in `README.md`.

### Existing frontend features

The current implementation includes:

**Public experience**
- Landing page.
- Live incident and recovery activity interfaces.
- OpenStreetMap-based map interface.
- Recent environmental reports.
- Recovery opportunities.
- Environmental impact statistics.
- Explanation of the reporting-to-cleanup workflow.

**Authentication interfaces**
- Resident login and registration.
- Recovery agency registration.
- Role-based interfaces for residents, agencies, coordinators, and administrators.

**Resident workspace**
- Environmental report submission.
- Location and GPS coordinate inputs.
- Incident descriptions and categories.
- Optional photo upload.
- Personal reports and status tracking.

**Coordinator/admin workspace**
- Incident review and filtering.
- Incident status management.
- Recovery opportunity creation.
- Agency management and approval.
- Cleanup assignment.
- Completed cleanup verification.

**Agency workspace**
- Available recovery opportunity discovery.
- Assignment acceptance.
- Cleanup progress updates.
- Completion evidence submission.
- Recovered material records.

**Other existing functionality**
- Public impact dashboard.
- Incident detail pages.
- Recovery opportunity detail pages.
- Shared UI components.
- Loading and error states.
- Axios API service modules.
- Persisted authentication implementation.
- Responsive styling.

### Existing technical configuration

- React.
- Vite.
- TypeScript.
- Axios.
- Vite development proxy.
- Expected API base URL: `http://localhost:5000/api`.

### Current limitations

The repository currently contains the frontend only. There is no implemented backend API.

Not all existing frontend features are functional.

In particular:
- The map interface exists but is not working correctly yet.
- Authentication interfaces exist, but real authentication requires backend integration.
- Reporting interfaces exist, but real persistence requires the backend.
- Dashboards exist, but their metrics must come from actual database records.
- Coordinator and agency workflows exist as interfaces, but their backend operations are not implemented.

Never assume that an interface is fully functional just because it exists.

Inspect the implementation and verify it.

---

## 3. Technology Stack

Use the following stack unless a genuine technical limitation requires a documented alternative.

### Monorepo
- pnpm workspaces.

### Frontend — `apps/web`
- React.
- Vite.
- TypeScript.
- Tailwind CSS.
- React Router.
- TanStack Query.
- Axios.
- React Hook Form.
- Zod.
- Recharts.
- Leaflet.
- OpenStreetMap.

Preserve the existing frontend dependencies and configuration where possible.

### Backend — `apps/api`
- Node.js.
- Express.
- TypeScript.
- Better Auth.
- PostgreSQL.
- Prisma ORM.
- Zod.

### Shared package — `packages/shared`
- Shared TypeScript types where useful.
- Shared Zod validation schemas where appropriate.
- Common constants and enums where genuinely shared.

Do not move every type into the shared package. Keep application-specific types close to their respective applications.

### Communication

The frontend communicates with the backend through REST APIs.

The frontend must never access PostgreSQL or Prisma directly.

---

## 4. Monorepo Architecture

Use a simple pnpm workspace structure.

```text
drainwatch/
├── apps/
│   ├── web/
│   │   └── src/
│   └── api/
│       ├── src/
│       │   ├── config/
│       │   ├── lib/
│       │   ├── middleware/
│       │   ├── modules/
│       │   ├── routes/
│       │   ├── app.ts
│       │   └── server.ts
│       └── prisma/
│           └── schema.prisma
│
├── packages/
│   └── shared/
│       └── src/
│
├── package.json
├── pnpm-workspace.yaml
├── agent.md
├── instruction.md
└── README.md
```

The structure may be adjusted to accommodate the existing frontend without breaking it.

Use a modular monolith.

Keep frontend and backend independently runnable, buildable, and testable.

The backend should be organised by business modules, not excessive architectural layers.

Avoid:
- Microservices.
- Unnecessary abstractions.
- Overengineering.
- Duplicated business logic.
- Excessive repository/service patterns.
- Circular dependencies.

---

## 5. Authentication and Authorisation

Use Better Auth for authentication and session management.

Do not create a separate authentication system alongside Better Auth.

Support these application roles:

- RESIDENT
- AGENCY
- COORDINATOR
- ADMIN

Use Better Auth's supported configuration and schema extension mechanisms.

Requirements:
- Resident registration and login.
- Agency registration and login.
- Session management.
- Logout.
- Secure password handling.
- Role-based access control.
- Protected API routes.
- Agency approval enforcement.

Use the recommended Better Auth integration for Express.

The frontend should use the appropriate Better Auth client and session handling.

Configure cookies and CORS correctly for local frontend/backend development. Use secure cookie settings in production.

The backend must verify the authenticated user and their permissions on every protected operation.

Frontend route protection is not a security boundary.

Do not trust a role supplied by the client.

Users must not be able to register themselves as coordinators or administrators. Privileged roles must be granted through authorised administrative operations or controlled seeding.

An agency must be approved before it can accept recovery assignments.

---

## 6. Core Product Modules

### A. Environmental Incidents

Residents can report:

- Flooding.
- Blocked drainage.
- Illegal dumping.
- Other environmental hazards.

An incident should support:

- Title.
- Description.
- Category.
- Severity.
- Address or location description.
- Latitude and longitude.
- One or more images.
- Reporter.
- Submission timestamp.
- Current status.

Incident statuses:

- SUBMITTED
- UNDER_REVIEW
- VERIFIED
- IN_PROGRESS
- RESOLVED
- REJECTED
- CLOSED

Residents can view and track their own private reports.

### B. Incident Management

Coordinators can:
- View environmental incidents.
- Filter by category, severity, and status.
- Inspect photos and location.
- Verify or reject reports.
- Update statuses.
- View status history.
- Create recovery opportunities from eligible incidents.

Important: Not every environmental incident should become a recovery opportunity.

Flooding and blocked drainage may require direct environmental intervention without recyclable material recovery.

### C. Agency Management

Agencies register organisations and provide:

- Organisation name.
- Registration number (optional).
- Contact person.
- Email.
- Phone.
- Address.
- Operating location.
- Description.
- Supported recyclable material categories.
- Optional logo or organisation images.

Agency statuses:

- PENDING
- APPROVED
- REJECTED
- SUSPENDED

Only approved agencies can accept recovery assignments.

### D. Waste Recovery Marketplace

Coordinators can create recovery opportunities from eligible verified waste incidents.

An opportunity should contain:

- Source incident.
- Title.
- Description.
- Location.
- Images.
- Estimated waste types or volume.
- Supported recovery materials.
- Priority.
- Assignment status.

Opportunity statuses:

- DRAFT
- PUBLISHED
- ASSIGNED
- IN_PROGRESS
- AWAITING_VERIFICATION
- COMPLETED
- CANCELLED

Approved agencies can browse and filter published opportunities.

An exclusive opportunity must not be accepted by multiple agencies.

Enforce this rule transactionally in the backend and through appropriate database constraints.

Coordinators can also assign agencies directly.

### E. Cleanup and Material Recovery

Assigned agencies can:

- View assignment details.
- Start cleanup.
- Update progress.
- Upload before-and-after evidence.
- Submit cleanup notes.
- Record recovered materials.

Material categories:

- PLASTIC
- METAL
- PAPER
- GLASS
- ELECTRONIC_WASTE
- TEXTILE
- OTHER

Each recovered material record includes:

- Category.
- Quantity.
- Unit (kg, tonnes, pieces).
- Optional description.

An agency submits completion for coordinator verification.

The assignment moves to AWAITING_VERIFICATION.

A coordinator reviews the evidence and material records before marking the assignment COMPLETED.

Only verified material records count towards confirmed environmental impact.

### F. Impact Dashboard

Metrics must be calculated from actual database records.

Include:
- Total incidents.
- Open incidents.
- Verified incidents.
- Resolved incidents.
- Available opportunities.
- Completed assignments.
- Total verified recovered materials.
- Material breakdown.
- Interventions over time.

Do not hardcode real-looking environmental statistics.

Demo records must be clearly identifiable as demonstration data.

### G. Public Impact Page

Display:
- Verified cleanups.
- Recovered materials.
- Resolved incidents.
- Public environmental map.
- Community environmental activity.

Never expose residents' personal information or private agency information.

---

## 7. Database and Prisma

Use PostgreSQL with Prisma ORM.

Core application entities should include:

- User integration with Better Auth.
- Agency.
- AgencyMaterialCategory.
- EnvironmentalIncident.
- IncidentImage.
- IncidentStatusHistory.
- RecoveryOpportunity.
- AgencyAssignment.
- RecoveredMaterial.
- InterventionEvidence.

Follow Better Auth's official Prisma integration requirements.

Keep Better Auth-managed authentication fields and models compatible with its generated schema.

Extend the user model for application-specific roles and relationships using the supported integration approach.

Use:
- Appropriate primary and foreign keys.
- Unique constraints.
- Database indexes.
- Decimal precision for material quantities.
- UTC timestamps.
- Referential integrity.
- Prisma migrations.

Use transactions for operations involving multiple related database updates.

Never manually alter a production database without a corresponding migration.

---

## 8. Backend API

Build REST APIs using Express.

Suggested route groups:

```text
/api/auth/*
/api/incidents
/api/incidents/:id
/api/agencies
/api/agencies/:id
/api/opportunities
/api/opportunities/:id
/api/assignments
/api/assignments/:id
/api/impact
```

These are conventions, not a requirement to create every endpoint exactly as listed.

Requirements:
- Validate requests using Zod.
- Use clear request and response DTOs.
- Apply authentication and role checks.
- Use appropriate HTTP methods and status codes.
- Return consistent error responses.
- Handle database errors safely.
- Avoid exposing internal error details in production.
- Document APIs using OpenAPI where practical.

Keep business logic in backend modules, not frontend components.

---

## 9. Maps and Location

Use Leaflet with OpenStreetMap.

No paid map service is required.

Support:
- Incident markers.
- Recovery opportunity markers.
- Different marker styles by category or status.
- Category and status filters.
- Marker previews.
- Location selection during report creation.
- Manual location entry when GPS is unavailable.

The existing map implementation must be inspected and debugged rather than replaced automatically.

Check:
- Leaflet installation.
- CSS imports.
- Map container dimensions.
- React component lifecycle.
- Tile-layer configuration.
- Coordinate validity.
- Vite environment and network configuration.

Do not assume users will always grant GPS access.

---

## 10. File Uploads

Incident photos and cleanup evidence must use a proper file-storage solution.

Do not store large image binaries directly in PostgreSQL.

Keep storage configurable.

Support local development storage and make it possible to integrate object storage in production.

Validate file size and file type. Never trust filenames or MIME types supplied by clients.

Store file metadata and URLs in PostgreSQL.

---

## 11. Frontend Requirements

Preserve the existing design and implementation wherever possible.

Design direction:
- Green primary colour.
- Neutral backgrounds.
- Strong typography.
- Consistent spacing.
- Clear information hierarchy.
- Minimal decorative elements.
- Responsive layouts.

Avoid:
- Generic AI dashboard aesthetics.
- Excessive gradients.
- Unnecessary animations.
- Oversized decorative cards.
- Inconsistent typography.

Separate experiences for:
- Public visitors.
- Residents.
- Coordinators.
- Agencies.
- Administrators.

Every functional interface must have appropriate loading, empty, error, validation, and success states.

No inert buttons or forms.

Do not replace real backend data with hardcoded frontend arrays.

---

## 12. Business Rules and Workflow Integrity

The backend must enforce these rules:

1. Residents can only access and modify their own private reports.
2. Only authorised coordinators and administrators can verify incidents.
3. Only eligible verified incidents can generate recovery opportunities.
4. Only approved agencies can accept assignments.
5. An exclusive opportunity cannot be accepted by multiple agencies.
6. Agencies can only manage their own assignments.
7. Agencies cannot verify their own assignments.
8. Cleanup evidence must be reviewed by an authorised coordinator.
9. Unverified recovered material records must not contribute to confirmed impact.
10. Invalid workflow transitions must be rejected.
11. Important workflow transitions must be auditable.
12. Privileged roles cannot be self-assigned through public registration.

Use database transactions for concurrent or multi-record operations.

---

## 13. Testing and Demo Data

Create deterministic development seed data.

Include:
- Several demo incidents.
- At least two approved agencies.
- At least one pending agency.
- Recovery opportunities.
- Assignments.
- Recovered material records.
- Incident and assignment status histories.

Document development credentials in setup documentation or environment configuration.

Never hardcode production credentials.

Test the critical workflow:

1. Resident registers and logs in.
2. Resident submits an illegal dumping report with location and photo.
3. Coordinator reviews and verifies it.
4. Coordinator creates a recovery opportunity.
5. Approved agency discovers it.
6. Agency accepts the assignment.
7. Agency starts cleanup.
8. Agency uploads evidence.
9. Agency records recovered materials.
10. Coordinator verifies completion.
11. Opportunity becomes completed.
12. Impact dashboard reflects verified database records.

Also test:
- Unapproved agencies cannot accept assignments.
- Two agencies cannot accept the same exclusive assignment.
- Residents cannot access coordinator endpoints.
- Agencies cannot modify another agency's assignments.
- Unverified material records are excluded from impact.
- Invalid workflow transitions are rejected.

---

## 14. Engineering Standards

- Inspect before changing.
- Preserve existing working code.
- Keep TypeScript strict.
- Use environment variables for secrets and configuration.
- Provide `.env.example` files.
- Keep code readable and maintainable.
- Avoid unnecessary dependencies.
- Keep frontend and backend independently runnable.
- Keep the project buildable throughout implementation.
- Do not claim functionality unless it has been implemented and tested.
- Do not introduce fake APIs or pretend database persistence.
- Make sensible decisions for nonessential details.

Read `README.md` and `instruction.md` if they exist.

The original `instruction.md` is a product-flow reference. Reconcile its requirements with this document and flag genuine conflicts rather than silently ignoring them.

---

## 15. Implementation Priorities

Implement in this order:

1. Inspect the existing repository and document its state.
2. Establish the pnpm monorepo without losing frontend functionality.
3. Move the existing Vite frontend into `apps/web`.
4. Set up Express in `apps/api`.
5. Configure PostgreSQL and Prisma.
6. Integrate Better Auth and application roles.
7. Implement incident reporting and management.
8. Implement agency registration and approval.
9. Implement recovery opportunities and assignment.
10. Implement cleanup evidence and material recovery.
11. Implement coordinator verification.
12. Connect frontend pages to real API operations.
13. Fix the existing map integration.
14. Implement impact analytics from verified database records.
15. Add tests, seed data, and documentation.

Prioritise the complete end-to-end workflow over additional features.

---

## 16. Expected Deliverables

- Working pnpm monorepo.
- Preserved Vite frontend.
- Express backend.
- PostgreSQL database.
- Prisma schema and migrations.
- Better Auth integration.
- Role-based access control.
- Functional incident-to-recovery workflow.
- Development seed data.
- API documentation.
- Environment examples.
- README with setup and deployment instructions.
- Automated tests for critical workflows.

**Definition of success:** A working DrainWatch application where a resident can report an environmental issue, a coordinator can verify it, an approved agency can complete the cleanup, and verified environmental impact is reflected in the platform.