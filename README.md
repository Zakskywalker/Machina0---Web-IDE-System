# Machina0 IDE — Standalone 3D Flip-Wall Architecture & CodeBrowse Studio

A single-file, dark-themed, zero-build **4-wall 3D IDE & architecture workbench** packaged inside [`Machina0_IDE.html`](Machina0_IDE.html).

Run it directly from disk (`file://`) or upload it as a single static HTML file to any web host (GitHub Pages, IONOS, Apache, Nginx, Netlify, Cloudflare Pages, or `php -S` / `python -m http.server`). Online CDN scripts (**Three.js r128** and **Monaco Editor 0.52.2**) enhance WebGL and code editing, and built-in offline fallbacks activate automatically when disconnected.

---

## Package Contents

| File | Description |
|---|---|
| [`Machina0_IDE.html`](Machina0_IDE.html) | Self-contained HTML/CSS/JS standalone application (zero build step, zero required backend). |
| [`README.md`](README.md) | Documentation, deployment guide, keyboard shortcuts, and security notes for uploading/sharing. |

---

## Features & 4-Wall 3D Architecture

Switch between all **4 interactive panels** using the topbar tabs, single-wall **SMB3-style fortress flips** (`Y-Gate` horizontal spinning door or `X-Trapdoor` vertical tumble), **or** the interactive **4-Sided 3D Geometric Cube Controller** (`▣ Cube View` / `Alt+C`).

### 3D Geometric Cube Flip Controller (`Alt+C`)
- Zooms out into a solid 4-sided rotating 3D cube with angled metallic top/bottom caps and live miniature previews on every face.
- **Top label** displays the **active working directory** (project name, active subdirectory, file count, LOC, and connection paths).
- **Bottom label** displays the **screen name currently in view** (`Face 1–4 of 4`), quick-jump indicator dots, and `Flip Left` / `Open Full Size` / `Flip Right` controls.
- Spin with left/right arrows, `←` / `→` keys, or horizontal mouse drag; **click the front panel** (or press `Enter`) to expand directly to full size (`Esc` / `Alt+C` exits).

### Wall 1 — Dark Architecture Template & Three.js Targeted Code Slab
- Inline-editable title, subtitle, deployment checklist, and custom notes auto-saved to `localStorage`.
- 5 tabbed sections: **Overview & Runtime**, **Deploy & Paths**, **Quantum-Safe PQC Encryption (NIST FIPS 203/204, SP 800-227, FIPS 197 / SP 800-38D, RFC 5869 / FIPS 180-4, RFC 9935)**, **Scanned Code Map**, and **Custom Template Notes / Cache Management**.
- **Embedded Three.js Targeted Code Flip-Wall**: target any scanned file, symbol, or line range and project it onto a beveled 3D slab with hinge axle, drag-orbit, scroll-zoom, and 180° double-click flip comparing **Front (Current / After)** vs **Back (Original / Before)**.
- One-click **Export Guide** (dark HTML snapshot) and **Export / Import Cache JSON**.

### Wall 2 — Monaco VS Code-Like Code Browser
- Loads **Monaco Editor 0.52.2** (`zm-quantum-dark` theme) when online; falls back instantly to a built-in offline editor (synced line-number gutter, highlighted lines, `Tab` indent, `Ctrl+S`, Find, word wrap, cursor `Ln / Col`).
- Activity bar panes: **Folder Explorer**, **Code Scanner & Symbols**, **Variable Location Flipper**, and **LocalStorage Cache & Diffs**.
- Multi-tab strip, breadcrumb path bar, collapsible bottom Console / File Variables / Active Diff drawer, and **Send to 3D Wall**.
- Supports **File System Access API** (`showDirectoryPicker()` with optional explicit **Write Disk** in Chromium/Edge) and universal `<input webkitdirectory>` fallback across Firefox/Safari/Chrome.

### Wall 3 — CodeBrowse 3D Visual Flow & Object Browser
- Automatically receives the **active opened folder** from any wall (no re-upload needed; use `Sync Active Folder` anytime).
- 6-KPI header strip: **Files Mapped**, **Total LOC**, **Linked Code Parts**, **Connection Paths**, **Security Controls**, and **High-Risk Alerts**.
- Multi-language span & dependency scanner supporting PHP, Kotlin, Java, JavaScript/TypeScript, Rust, Python, C#, PowerShell, Bash, HTML (`<section id="...">`), CSS, `.env`, and SQL (`CREATE TABLE`).
- **`CodeBrowse` view**: widescreen horizontal architectural layer bands containing live syntax-colored vertical code cards with adaptive LOD (`Highlights Preview` → `Full Source Code` on zoom / `Code Zoom`), inner `fn` / `class` / `section` highlight bands, glowing curved Bezier `Data Paths` with edge port pins & animated pulses, `Linked List` chain overlay, and `3D Tilt` (`Shift` / right-drag).
- **Single-File Lock & Scroll Trace (`🔒 Lock File` / `L` / double-click card)**:
  - Locks focus onto a single file card with an active reading playhead band, right-edge mini vertical scrollbar, and floating top status banner (`Open Monaco @ Line`, `Unlock (Esc)`).
  - Plain mouse wheel (or `↑` / `↓` / `PgUp` / `PgDn`) scrolls line-by-line without holding `Shift`.
  - Bezier curves stay anchored to each visible source line's live Y-coordinate as you scroll, auto-scrolling destination file cards to highlight the exact target line, pulsing a neon halo around the endpoint card, showing floating `↳ label :L#` badges, listing active flows in the Inspector, and surfacing clickable **off-screen edge beacons** when targets sit outside the viewport.
- **5-Color Call vs. Data-Flow Legend**:
  - **Emerald (`#34d399`)** — External function / method calls (`fn call`, round pins/packets)
  - **Electric Violet (`#c084fc`)** — Local same-file calls (`local call`, right-margin return arcs with `↑L#`/`↓L#` off-window indicators)
  - **Sky Cyan (`#38bdf8`)** — Imports / requires / includes (`import`, dashed curves)
  - **Amber Gold (`#ffb86c`)** — Data reads (`data read / DB`: SQL `SELECT`/`JOIN`, `.env` reads, `openField`/`blindIndex`, thick ribbons with diamond pins/packets)
  - **Coral-Rose (`#ff6b9d`)** — Data writes (`data write`: SQL `INSERT`/`UPDATE`/`DELETE`, `sealField`, thick ribbons with diamond pins/packets)
- **Right-Click Context Menu → Open in Monaco at Scrolled Line**:
  - Quick right-click on any file or Demo DB card opens a context menu displaying the exact hovered/scrolled line (`✎ Open in Monaco at Line N`, `Lock / Unlock File`, `Pin Scrolled Lines to 3D Slab`, `Flip Variable on Line`, or `Query Table in DB Panel`).
  - `Shift + Right-Click` jumps straight into Monaco at that exact line; right-drag continues to tilt the 3D wall.
- **Live Demo Database Tier (`🗄 Demo DB`)**: renders glowing amber table cards directly inside CodeBrowse 3D (and diamond nodes in `Original` orbital view) linked by `SELECT` (amber) and `INSERT`/`UPDATE`/`DELETE` (coral-rose) ribbons from the exact source lines querying them.
- **`Original` view**: interactive 3D orbiting node topology graph including Demo DB diamond nodes.
- Right-hand **Code & Node Inspector**: `Jump & Zoom to File` (files & Demo DB tables), `Zoom`, `Lock & Scroll`, `3D Slab`, `<> Monaco` (opens at the scrolled line or table schema), `Query DB` (for table cards), `Flip Var`, numbered `Functions & Sections` (`ALL` / `fn only`), live **Active Scrolled Flows**, clickable `Outgoing Connections` & `Incoming Callers`, and short content digest (`SHA:...`).
- Bottom progress bar charts (**Architectural Layers** and **Languages by Lines of Code**) plus **Graph JSON** export.

### Wall 4 — Database Connection & Schema Studio
- Multi-driver profile manager (`MySQL / MariaDB PDO`, `PostgreSQL`, `SQLite`, `SQL Server`, `Custom HTTP / PHP Bridge`).
- Parameterized config snippet generator (`PHP PDO`, `.env`, `Python`, `Node.js`, `C# .NET`) using environment variable placeholders.
- Auto-discovers `CREATE TABLE` schemas (tagging `PQENC:v1`, `PQBIDX:v1`, and `Argon2id` column annotations) and DB config variables from the scanned folder.
- **Live In-Browser Demo Database & SQL Sandbox**: pre-seeded with synthetic tables (`Users`, `Login_Attempts`, `Tech_Platform_Projects`, `Audit_Events`) plus auto-synthesized demo rows for custom scanned `.sql` `CREATE TABLE` definitions. Persisted in `localStorage` with one-click **`Reset DB`**.
  - Supports `SELECT ... FROM <Table> [WHERE col=val] [LIMIT n];`, `SELECT COUNT(*) FROM <Table>;`, `INSERT INTO <Table> (cols) VALUES (vals);`, `SHOW TABLES;`, `DESCRIBE <Table>;`, and `SHOW ENCRYPTED COLUMNS;`, plus quick preset buttons and direct jump to CodeBrowse DB data flows.
  - Inserts immediately update `localStorage` and refresh CodeBrowse 3D table card row counts.
  - Optional HTTP health-bridge tester for remote endpoints.

### Synced Variable Location Flipper (Wall 1 & Wall 2)
6 relocation operations with live before/after diff preview, **Undo (Flip Back)** history stack, automatic `localStorage` caching (`zm_arch_flip_v1:workspace`), and automatic 3D slab flip animation:
1. **Hoist to Top of File** (preserves `<?php`, shebang, `declare(strict_types=1)`, `'use strict'`)
2. **Move to Bottom of File** (preserves closing `?>`)
3. **Move to Specific Line #**
4. **Relocate into Another File** (leaves a traceability stub; auto-converts declarations to `KEY=VALUE` when moving into `.env` files)
5. **Swap Location with Variable B** (same-file or cross-file)
6. **Flip Value / Env Binding** (toggle boolean/host literal or wrap in `getenv()` / `ENV` / `os.environ.get()`)

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Alt + C` | Toggle **3D Geometric Cube Flip Controller** |
| `Alt + 1` / `2` / `3` / `4` | Jump directly to Architecture / Monaco IDE / CodeBrowse 3D / DB Panel |
| `Alt + ←` / `Alt + →` | Flip previous / next wall (SMB3 flip motion) |
| `Alt + F` | Toggle single-wall flip axis (`Y-Gate` vs `X-Trapdoor`) |
| `←` / `→` *(in Cube View)* | Spin 3D cube left / right |
| `1`–`4` *(in Cube View)* | Spin directly to face 1–4 |
| `Enter` or Click Front Face *(in Cube View)* | Expand facing panel to full size |
| `Esc` *(in Cube View)* | Exit Cube View |
| `L` *(in CodeBrowse 3D)* | Lock / unlock selected file for single-file scroll tracing |
| `↑` / `↓` / `PgUp` / `PgDn` *(when Locked)* | Scroll locked file card 1 line or 8 lines and update live endpoint flows |
| `Esc` *(in CodeBrowse 3D)* | Close right-click menu or unlock locked file |
| `Right-Click` / `Shift + Right-Click` *(CodeBrowse)* | Open context menu at hovered/scrolled line, or jump straight into Monaco at that line |
| `Ctrl + S` / `Cmd + S` | Rescan workspace and save edits to `localStorage` |

---

## Upload & Quick Start Guide

### 1. Local Offline Use
Double-click `Machina0_IDE.html` to open directly in Chrome, Edge, or Firefox, or serve locally over HTTP (recommended for WebCrypto secret locking and `showDirectoryPicker()`):

```bash
# PHP built-in server
php -S 127.0.0.1:8080 -t templates/machina0_ide

# Python built-in server
python -m http.server 8080 --directory templates/machina0_ide
```
Then open `http://127.0.0.1:8080/Machina0_IDE.html`.

### 2. Static Web Hosting (IONOS / Apache / Nginx / Netlify)
1. Upload **`Machina0_IDE.html`** into your web root (e.g. `www/html/Machina0_IDE.html` or rename to `index.html` if hosting standalone).
2. Ensure HTTPS is enabled (required by browsers for `window.crypto.subtle` AES-256-GCM DB secret locking and the File System Access API).
3. *(Optional)* If integrating into a site's Tools page, add a link pointing to `Machina0_IDE.html`.

### 3. Standalone GitHub Repository / GitHub Pages
1. Copy the entire `templates/machina0_ide/` folder contents (`Machina0_IDE.html` and `README.md`) to your repository root (optionally duplicate or rename `Machina0_IDE.html` to `index.html` for clean root URLs).
2. Enable **Settings → Pages → Deploy from branch (`main` / `/root`)**.

---

## Customization Notes
- **Home button link:** Update `<a href="technology.php" class="brand-home-link">` in `Machina0_IDE.html` to point to your own home page or `./` when hosting outside ResumeSite.
- **Inline documentation:** Click the main Architecture heading, subtitle, deployment checklist, or custom notes directly in the browser — edits save automatically to `localStorage`.
- **Storage key:** All browser state is stored under `zm_arch_flip_v1:workspace` (with built-in KB budget display, JSON export/import, and Clear Cache buttons).

---

## Security & Privacy Notes
- **100% client-side:** Opened folders stay in your browser session and local `localStorage` cache; no source code is transmitted to external servers.
- **No plaintext DB passwords stored:** Passwords typed into Wall 4 (DB Panel) are **never** written in plaintext to `localStorage`. They stay memory-only unless you explicitly encrypt them with a passphrase via **WebCrypto `AES-256-GCM` + `PBKDF2-SHA-384`** (`PQWEB:v1:` envelope).
- **Direct TCP note:** Browsers cannot open raw TCP sockets to MySQL/PostgreSQL directly; configure an authenticated HTTPS server bridge URL on Wall 4 only if you want live remote health checks.
- **Never commit real credentials:** Generated snippets always emit environment-variable placeholders rather than hardcoded passwords.

---

## License
Dual-licensed under the **MIT License** and **GNU GPLv3** (matching the host repository).
