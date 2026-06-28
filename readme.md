# Smart Asset Maintenance Management System

A full-stack enterprise application built on SAP Business Technology Platform using CAP Node.js for the backend and SAPUI5 Freestyle for the frontend. This project simulates a real-world industrial maintenance system used by manufacturing and facilities companies.

---

## What This Project Does

Technicians can log equipment issues and create work orders. Managers review and approve or reject those work orders. Administrators get a bird's-eye view through a dashboard showing live counts of assets, open issues, pending approvals, and closed cases.

The goal was to build something that reflects how SAP enterprise applications actually work — not just a CRUD demo, but a system with real business logic, role-based access, and proper architectural separation between the data layer, service layer, and UI layer.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | SAP Cloud Application Programming Model (CAP) Node.js |
| Frontend | SAPUI5 Freestyle — MVC pattern |
| Database (Development) | SQLite |
| Database (Production) | SAP HANA Cloud |
| Authentication | SAP XSUAA — OAuth 2.0 |
| Deployment | SAP BTP Cloud Foundry via MTA |
| OData Version | V4 |

---

## Features

### Dashboard
The home screen shows four KPI tiles — Total Assets, Open Work Orders, Pending Approvals, and Closed Orders. Each tile is clickable and navigates to a filtered view of the relevant work orders. Numbers are pulled live from the OData service.

### Asset Management
A searchable, filterable list of all equipment in the system. Each row shows the asset name, deployment location, and a color-coded status badge — green for operational, yellow for under maintenance, red for decommissioned. Clicking a row navigates to that asset's work orders.

### Work Order Management
Work orders can be created from within any asset's detail view. The create dialog loads technicians dynamically from the backend — no hardcoded list. Each work order tracks description, priority, status, and the assigned technician.

Full CRUD is supported. Multiple work orders can be selected and batch-deleted with a confirmation step.

### Approval Workflow

The status flow is intentionally constrained:

Open → Submit for Approval → Pending Approval → Approved

→ Rejected

State transitions are validated on the backend — you cannot approve something that has already been rejected, and you cannot submit something that is not open. The approve and reject buttons are hidden entirely once a work order reaches a terminal state.

### File Attachments
Technicians can attach photos or documents to any work order directly from the UI. Supported formats are JPG and PNG, up to 5MB. Files are stored as binary data through the OData stream.

### Search and Filter
Assets can be searched by name in real time. The search is case-insensitive and filters on the server side via OData. Dashboard tiles pass status filters through URL parameters so navigating back always restores the correct view.

### Internationalization
All UI text is externalized to an i18n properties file. Switching languages requires only adding a new properties file — no code changes needed.

---

## Data Model

Assets

└── WorkOrders

├── Technicians  (many-to-one)

└── Attachments  (one-to-many)

Four entities: Assets, WorkOrders, Technicians, Attachments. Associations are defined in CDS and automatically reflected in the OData metadata.

---

## UI5 Concepts This Project Covers

This was also built as a learning project to cover the full breadth of SAPUI5 development. Concepts implemented:

- MVC architecture with XML views and JavaScript controllers
- OData V4 model binding for both read and write operations
- Client-side routing with four pages and URL parameter passing
- XML Fragment-based dialogs for create and attach flows
- Expression binding for dynamic status colors
- JSON Model for local dashboard state management
- Custom OData V4 actions for approve, reject, and submit
- MultiSelect table with batch operations
- Live SearchField with server-side OData filtering
- MessageToast and MessageBox for user feedback
- FileUploader control for binary attachments
- GenericTile and NumericContent for dashboard KPIs
- i18n Resource Model with full text externalization

---

## Project Structure
smart-asset-maintenance/

├── db/

│   ├── schema.cds                        Entity definitions

│   └── data/                             CSV seed data for local development

├── srv/

│   ├── maintenance-service.cds           OData V4 service and action declarations

│   └── maintenance-service.js            Custom event handlers for business logic

├── app/assetsapp/webapp/

│   ├── controller/                       One controller per page

│   ├── view/                             XML views for all pages

│   ├── fragment/                         Reusable dialog fragments

│   ├── i18n/i18n.properties              All UI text strings

│   └── manifest.json                     App descriptor and routing config

├── xs-security.json                      XSUAA scope and role definitions

├── mta.yaml                              MTA deployment descriptor

└── package.json                          Dependencies and CDS configuration
---

## Running Locally

You need Node.js LTS and the SAP CDS CLI installed globally.

```bash
npm install -g @sap/cds-dk

git clone https://github.com/lakshyajha00/smart-asset-maintenance.git
cd smart-asset-maintenance

npm install
cds watch
```

Open `http://localhost:4004` in your browser. The app seeds sample data automatically from the CSV files in `db/data/`.

---

## Deploying to SAP BTP

```bash
# Install build tool
npm install -g mbt

# Login to Cloud Foundry
cf login -a https://api.cf.us10-001.hana.ondemand.com

# Build the MTA archive
mbt build

# Deploy
cf deploy mta_archives/maintainance-app_1.0.0.mtar
```

BTP services required: SAP HANA Cloud (hana-free), XSUAA (application), HTML5 Application Repository (app-host), Destination Service (lite).

---

## Roles and Security

Three roles are defined in `xs-security.json`:

- **Technician** — can view assets, create work orders, and upload attachments
- **Manager** — everything a Technician can do, plus approve and reject work orders
- **Admin** — full access across all entities and operations

In the local development environment, authentication is mocked by CDS so all features are accessible without login. On BTP, XSUAA enforces the roles through JWT token validation.

---

## Author

Lakshya Jha
GitHub: github.com/lakshyajha00
