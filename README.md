# SwiftTransport frontend only

Open `index.html` in a browser, or use VS Code Live Server. No installation required.

Files:
- index.html: layout
- style.css: responsive design
- app.js: navigation, demo records, forms, charts, filtering and theme

This is a standalone frontend demo. The dashboard numbers and records are illustrative; changes are in browser memory and disappear after refresh. There is no authentication, backend, database, or payment processing.

To integrate your own backend, replace `demoStore` and local mutation handlers with authenticated API calls. Suggested endpoints: GET /api/dashboard, GET/POST /api/bookings, GET /api/vehicles, GET /api/routes, GET /api/users, GET /api/reports. Enforce authorization, validation, and booking availability on the server. Do not put database or payment secret keys in browser code.
