# Machina0 — Web IDE System (6-Wall 3D Flip-Board Studio)

> **Dark-Mode Interactive Manual:** Open [`README_DARK.html`](./README_DARK.html) in any browser (or click **Docs** in the IDE topbar).

**Machina0 (`Vis_IDE`)** is a self-contained, zero-build, dark-mode **6-Wall 3D Flip-Board Web IDE** featuring Monaco Editor, Three.js architecture & ISO 5807 system flowcharting, variable data-route tracing, database tooling, and an auto-loaded Unit/Automation/Security Testing suite.

## 6 Native 3D Flip-Wall Panels

| Wall | Name | Highlights |
| :--- | :--- | :--- |
| **1** | **Architecture** | Dark editable architecture canvas, Three.js rotating code slab, variable flipper |
| **2** | **Monaco IDE** | VS Code Monaco editor with **local-vendor-first** loading (`vendor/monaco/vs/`), CDN fallback, and automatic offline built-in editor (`#fallbackEditor`) |
| **3** | **CodeBrowse 3D** | 3D visual code cards, dependency topology, and interactive object inspector |
| **4** | **DB Panel** | Connection profiles, SQL schema explorer, in-browser SQL sandbox, AES-GCM secret lock |
| **5** | **Flowchart 3D** | **Three.js ISO 5807 System Flowchart** (Terminator, Process, Decision, Data I/O, Database Cylinder), live auto-generation from open project files, standalone template/JSON viewer, **Variable & Data-Route Search**, **Cross-Wall Click-to-Jump** into Monaco (`file:line`), 2D/3D camera toggle, and Mermaid/JSON export |
| **6** | **Testing** | **Dedicated Unit, Automation & Security Testing Suite** — auto-discovers project test files, runs live static security checks (`eval`, raw SQL interpolation, hardcoded secrets, DOM XSS escaping, JSON import caps), stores custom unit/automation tests per project, and tracks **Result Analytics** (pass rate %, trend delta, duration) |

## Self-Hosted Resilience & VPS MySQL Backups
* **Zero CDN Single Point of Failure:** On VPS deployments, `vendor/monaco/vs/` and `vendor/three/three.module.js` are served locally first, falling back to jsDelivr CDN and finally to the built-in offline editor — **source code in `state.files` and `localStorage` is never lost if Monaco or CDNs go down**.
* **VPS MySQL Cloud Snapshots (`api_projects.php`):** Use **Save VPS** / **Load VPS** in the topbar to persist full project files, stored unit/automation tests, and flowchart snapshots in MySQL (`vis_ide_projects`, per-user isolated and CSRF-protected).

## Files
* `Machina0_IDE.html` (deployed as `index.html` on `/Vis_IDE/`) — Main 6-Wall 3D Flip-Board IDE
* `flowchart-panel.js` — Shared Three.js ISO 5807 Flowchart, Variable Data-Route Tracer, and Unit/Automation/Security Testing engine
* `README_DARK.html` — Self-contained dark-mode visual documentation & quick-start guide
