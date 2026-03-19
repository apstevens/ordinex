# Case Management SPA - Documentation

## Overview

A proof-of-concept legal case management application built with React, TypeScript, and Vite. This single-page application (SPA) integrates with Microsoft Dataverse to manage legal matters, documents, activities, and precedents with Azure AD authentication.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Application Features](#application-features)
- [Project Structure](#project-structure)
- [Authentication](#authentication)
- [Data Model](#data-model)
- [API Integration](#api-integration)
- [Development](#development)

## Tech Stack

- **Frontend Framework**: React 19.2.0
- **Language**: TypeScript 5.9.3
- **Build Tool**: Vite 7.3.1
- **Routing**: React Router DOM 7.13.1
- **Authentication**: Azure MSAL (Microsoft Authentication Library)
  - @azure/msal-browser 5.3.0
  - @azure/msal-react 5.0.5
- **HTTP Client**: Axios 1.13.6
- **Backend**: Microsoft Dataverse (Dynamics 365)

## Architecture

### High-Level Architecture

```
┌─────────────────┐
│   React SPA     │
│   (Frontend)    │
└────────┬────────┘
         │
         │ MSAL Auth
         ├──────────────► Azure AD
         │
         │ OData API
         ├──────────────► Dataverse
         │                (CRM Backend)
         │
         │ HTTPS
         ├──────────────► Azure Function
         │                (Power BI Tokens)
         │
         └──────────────► Custom Entities
                          - cm_matters
                          - cm_matteractivities
                          - cm_matterdocuments
                          - cm_precedents
                          - cm_feeearners
```

### Project Structure

This application consists of two separate deployable services:

1. **case-mgmt-spa/** - React frontend (this directory)
2. **powerbi-embed-function/** - Azure Function for Power BI integration (sibling directory)

Both projects are maintained in the parent "Case Management PoC" folder for organizational purposes.

### Component Architecture

- **Pages**: Route-level components (Dashboard, Matters, MatterDetail, etc.)
- **Layout**: Shared layout wrapper (AppLayout)
- **Components**: Reusable UI components (Modal, Breadcrumbs)
- **Hooks**: Custom React hooks (useDataverse)
- **Types**: TypeScript type definitions
- **Constants**: Enums and lookup mappings

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn
- Azure AD tenant access
- Dataverse environment

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Environment Configuration

Configure authentication in `src/auth/msalConfig.ts`:

```typescript
export const msalConfig: Configuration = {
  auth: {
    clientId: "YOUR_CLIENT_ID",
    authority: "https://login.microsoftonline.com/YOUR_TENANT_ID",
    redirectUri: "http://localhost:5173",
  },
  cache: {
    cacheLocation: "localStorage",
  },
};

export const dataverseScope = [
  "https://YOUR_ORG.crm11.dynamics.com/user_impersonation",
];
```

## Application Features

### 1. Dashboard

**Route**: `/`

Provides an executive overview with real-time metrics:
- Total Matters
- New Matters
- Conflict Review
- Active Matters
- Ready for Billing
- Closed Matters

### 2. Matters Management

**Route**: `/matters`

Features:
- View all legal matters in a table
- Create new matters with:
  - Matter name
  - Stage (New, Conflict Review, Active)
  - Status (Active, On Hold, Closed)
  - Fee Earner assignment
- Click on any matter to view details

### 3. Matter Detail View

**Route**: `/matters/:id`

Comprehensive matter management with four main sections:

#### Workflow Section
- View and edit matter stage and status
- Assign fee earners
- Validation rules:
  - Fee Earner is required
  - Cannot move stage backwards
  - Closed stage requires Closed status
- Automatic activity logging on updates

#### Activity Section
- Timeline of all matter activities
- Displays activity details and timestamps
- Activities are automatically created for:
  - Workflow updates
  - Document generation

#### Documents Section
- Drag-and-drop file upload
- Click to upload files
- View all uploaded documents with metadata
- Document generation from precedents

#### Precedents Section
- Browse available document templates
- Categorized precedents:
  - Engagement
  - Litigation
  - Finance
  - Closure
  - Internal
- Generate documents from templates with one click
- Auto-populates document with matter details

### 4. Clients Management

**Route**: `/clients`

Placeholder for client management functionality.

### 5. Reports

**Route**: `/reports`

Power BI embedded analytics and reporting:
- Sidebar navigation for available reports
- Interactive Power BI dashboards
- Real-time data visualization
- Reports include:
  - Case Analytics
  - Client Overview
  - Financial Summary

**Backend**: Requires Azure Function for secure embed token generation (see [Backend Services](#backend-services))

## Project Structure

```
case-mgmt-spa/
├── src/
│   ├── api/
│   │   ├── dataverse.ts           # Dataverse API client
│   │   └── matterService.ts       # Matter-specific API calls
│   ├── auth/
│   │   └── msalConfig.ts          # Azure AD configuration
│   ├── components/
│   │   ├── Breadcrumbs.tsx        # Navigation breadcrumbs
│   │   └── Modal.tsx              # Modal dialog component
│   ├── constants/
│   │   └── matterConstants.ts     # Stage, status, and activity labels
│   ├── hooks/
│   │   └── useDataverse.ts        # Custom hook for Dataverse API
│   ├── layout/
│   │   └── AppLayout.tsx          # Main application layout
│   ├── pages/
│   │   ├── Clients.tsx            # Clients page
│   │   ├── Dashboard.tsx          # Dashboard with metrics
│   │   ├── Login.tsx              # Login/authentication page
│   │   ├── MatterDetail.tsx       # Individual matter details
│   │   ├── Matters.tsx            # Matters list
│   │   └── Reports.tsx            # Reports page
│   ├── styles/
│   │   ├── dashboard.css
│   │   ├── global.css
│   │   ├── layout.css
│   │   ├── login.css
│   │   ├── matterdetails.css
│   │   ├── matters.css
│   │   └── modals.css
│   ├── types/
│   │   ├── businessUnit.ts
│   │   ├── matter.ts              # Matter type definitions
│   │   ├── matterActivity.ts      # Activity type definitions
│   │   ├── matterDocument.ts      # Document type definitions
│   │   └── system.ts
│   ├── App.tsx                    # Main application component
│   ├── main.tsx                   # Application entry point
│   └── index.css                  # Global styles
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Authentication

### Azure AD Integration

The application uses Microsoft Authentication Library (MSAL) for secure authentication:

1. **Login Flow**:
   - Unauthenticated users are redirected to `/login`
   - MSAL redirect to Azure AD login
   - Upon success, user is redirected back to application

2. **Token Management**:
   - Access tokens are acquired silently for API calls
   - Tokens are cached in localStorage
   - Automatic token refresh

3. **Protected Routes**:
   - All routes except `/login` require authentication
   - `useIsAuthenticated()` hook checks authentication status

### Dataverse Scope

```typescript
dataverseScope = [
  "https://org55148b20.crm11.dynamics.com/user_impersonation"
]
```

## Data Model

### Matter Entity (`cm_matters`)

```typescript
interface Matter {
  cm_matterid: string;          // Unique identifier
  cm_name: string;              // Matter name
  cm_stage: number;             // Current stage (enum)
  cm_status: number;            // Current status (enum)
  cm_opendate?: string;         // Date matter opened
  _cm_feeearner_value?: string; // Fee earner lookup
  cm_FeeEarner?: {              // Expanded fee earner
    cm_name: string;
  };
  cm_Supervisor?: {             // Expanded supervisor
    cm_name: string;
  };
}
```

### Matter Activity Entity (`cm_matteractivities`)

```typescript
interface MatterActivity {
  cm_matteractivityid: string;  // Unique identifier
  cm_name: string;              // Activity name
  cm_type: number;              // Activity type (enum)
  cm_details: string;           // Activity description
  createdon: string;            // Timestamp
}
```

### Matter Document Entity (`cm_matterdocuments`)

```typescript
interface MatterDocument {
  cm_matterdocumentid: string;  // Unique identifier
  cm_name: string;              // Document name
  cm_file?: string;             // Base64 encoded file
  createdon: string;            // Upload timestamp
}
```

### Enumerations

#### Matter Stages
- `100000000`: New
- `100000001`: Conflict Review
- `100000002`: Active
- `100000003`: Awaiting External
- `100000004`: Ready To Bill
- `100000005`: Closed

#### Matter Status
- `100000000`: Active
- `100000001`: On Hold
- `100000002`: Closed

#### Precedent Categories
- `100000000`: Engagement
- `100000001`: Litigation
- `100000002`: Finance
- `100000003`: Closure
- `100000004`: Internal

## API Integration

### useDataverse Hook

Custom React hook for making authenticated API calls to Dataverse:

```typescript
const { call } = useDataverse();

// GET request
const matters = await call("cm_matters?$select=cm_name");

// POST request
await call("cm_matters", {
  method: "POST",
  body: JSON.stringify({
    cm_name: "New Matter",
    cm_stage: 100000000
  })
});

// PATCH request
await call(`cm_matters(${id})`, {
  method: "PATCH",
  body: JSON.stringify({
    cm_stage: 100000002
  })
});
```

### OData Query Patterns

```typescript
// Select specific fields
"cm_matters?$select=cm_matterid,cm_name,cm_stage"

// Expand related entities
"cm_matters?$expand=cm_FeeEarner($select=cm_name)"

// Filter records
"cm_matteractivities?$filter=_cm_matter_value eq ${id}"

// Order results
"cm_matteractivities?$orderby=createdon desc"

// Combine multiple operations
"cm_matters?$select=cm_name&$filter=cm_stage eq 100000002&$orderby=cm_opendate desc"
```

## Development

### File Upload

Document upload supports:
- Drag-and-drop interface
- Click to select files
- Visual feedback during drag
- Automatic matter association

```typescript
const uploadFile = async (file: File) => {
  await call("cm_matterdocuments", {
    method: "POST",
    body: JSON.stringify({
      cm_name: file.name,
      "cm_Matter@odata.bind": `/cm_matters(${id})`
    })
  });
};
```

### Document Generation

Generate documents from precedent templates:

```typescript
const handleGeneratePrecedent = async (precedentId: string) => {
  const generatedContent = `
    Matter: ${matter.cm_name}
    Stage: ${stageLabels[matter.cm_stage]}
    Status: ${statusLabels[matter.cm_status]}
  `;

  const base64 = btoa(generatedContent);

  await call("cm_matterdocuments", {
    method: "POST",
    body: JSON.stringify({
      cm_name: `Generated - ${matter.cm_name}`,
      cm_file: base64,
      "cm_Matter@odata.bind": `/cm_matters(${id})`,
      "cm_Precedent@odata.bind": `/cm_precedents(${precedentId})`
    })
  });
};
```

### Validation Rules

Matter workflow validation (see [MatterDetail.tsx:83-90](src/pages/MatterDetail.tsx#L83-L90)):

1. Fee Earner must be assigned
2. Stage cannot move backwards
3. Closed stage requires Closed status

### Activity Logging

Automatic activity creation for workflow changes:

```typescript
await call("cm_matteractivities", {
  method: "POST",
  body: JSON.stringify({
    cm_name: "Workflow Update",
    cm_type: 100000001, // Stage Changed
    cm_details: `Stage updated to ${stageLabels[stage]}`,
    "cm_matter@odata.bind": `/cm_matters(${id})`
  })
});
```

## Backend Services

### Power BI Embed Function

Located in `../powerbi-embed-function/`, this Azure Function provides secure Power BI embed token generation.

**Purpose**:
- Generates time-limited embed tokens for Power BI reports
- Keeps Azure AD secrets secure (server-side only)
- Prevents client-side exposure of credentials

**Setup**:
1. Navigate to the function directory:
   ```bash
   cd "../powerbi-embed-function"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure settings in `local.settings.json`:
   - TENANT_ID - Your Azure tenant ID
   - CLIENT_ID - Azure AD app client ID
   - CLIENT_SECRET - Azure AD app secret
   - WORKSPACE_ID - Power BI workspace ID

4. Run locally:
   ```bash
   npm start
   ```

5. Deploy to Azure:
   ```bash
   func azure functionapp publish YOUR_FUNCTION_APP_NAME
   ```

**API Endpoint**:
```
GET /api/embed-token?reportId={reportId}
```

**Response**:
```json
{
  "token": "eyJ0...",
  "tokenId": "abc123...",
  "expiration": "2026-03-08T12:00:00Z",
  "embedUrl": "https://app.powerbi.com/reportEmbed?...",
  "reportId": "your-report-id"
}
```

For detailed documentation, see `../powerbi-embed-function/README.md`

## Best Practices

### Error Handling
- All API calls wrapped in try-catch blocks
- User-friendly error messages displayed in UI
- Console logging for debugging

### State Management
- React hooks for local component state
- Loading states for async operations
- Optimistic UI updates where appropriate

### Performance
- Minimal re-renders with proper dependency arrays
- Selective field fetching with `$select`
- Lazy loading of related entities

### Code Organization
- Clear separation of concerns
- Reusable custom hooks
- Type safety with TypeScript
- Consistent naming conventions

## Future Enhancements

Potential areas for expansion:
- Client management functionality
- Advanced reporting and analytics
- Document preview and editing
- Email integration
- Time tracking and billing
- Task management
- Calendar integration
- Advanced search and filtering
- Bulk operations
- Role-based access control
- Audit trail
- Notifications and alerts

---

**Version**: 0.0.0
**Last Updated**: March 2026
