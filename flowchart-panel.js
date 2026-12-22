/**
 * Three.js ISO 5807 System Flowchart Panel (v1.0)
 * Shared module for VPS /Vis_IDE/ and ResumeSite tech_platform.php
 *
 * Features:
 *   - True ISO 5807 standard 3D shapes (Terminator, Process, Decision, Data I/O, Database Cylinder)
 *   - Auto-generates system flowcharts live from open IDE project files (PHP/JS/TS/SQL/Python/HTML)
 *   - Standalone Flowchart Mode: open/import JSON, load templates, add nodes/edges, export JSON & Mermaid
 *   - Interactive 3D Orbit/Zoom + 1-click 2D Top-Down Flat Flowchart Camera toggle
 */
(function () {
  if (window.VisIdeFlowchartPanel) return;

  const THREE_LOCAL = './vendor/three/three.module.js';
  const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
  const MAX_IMPORT_BYTES = 1024 * 1024; // 1 MB JSON import cap
  const MAX_GRAPH_NODES = 250;
  const MAX_GRAPH_EDGES = 600;

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeImportedGraph(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) return null;
    const validTypes = new Set(Object.keys(SHAPE_META));
    const safeNodes = parsed.nodes.slice(0, MAX_GRAPH_NODES).map((n, idx) => ({
      id: String(n?.id || `n_${idx}`).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 48),
      type: validTypes.has(String(n?.type)) ? String(n.type) : 'process',
      label: String(n?.label || 'Node').slice(0, 80),
      detail: String(n?.detail || '').slice(0, 300),
      file: String(n?.file || '').slice(0, 160),
    }));
    const validIds = new Set(safeNodes.map((n) => n.id));
    const safeEdges = parsed.edges.slice(0, MAX_GRAPH_EDGES)
      .map((e) => ({
        from: String(e?.from || '').replace(/[^A-Za-z0-9_-]/g, '_'),
        to: String(e?.to || '').replace(/[^A-Za-z0-9_-]/g, '_'),
        label: String(e?.label || '').slice(0, 40),
      }))
      .filter((e) => validIds.has(e.from) && validIds.has(e.to));
    return {
      name: String(parsed.name || 'Imported Flowchart').slice(0, 120),
      nodes: safeNodes,
      edges: safeEdges,
    };
  }

  const SHAPE_META = {
    terminator: { label: 'Terminator (Start/End)', color: '#48DA9B', hex: 0x48da9b, iso: 'ISO 5807 Start/End' },
    process:    { label: 'Process (Function/Step)', color: '#4cc2ff', hex: 0x4cc2ff, iso: 'ISO 5807 Process' },
    decision:   { label: 'Decision (Branch/Guard)', color: '#f0b429', hex: 0xf0b429, iso: 'ISO 5807 Decision' },
    io:         { label: 'Data / API I/O',          color: '#b388ff', hex: 0xb388ff, iso: 'ISO 5807 Input/Output' },
    database:   { label: 'Database / Storage',      color: '#2dd4bf', hex: 0x2dd4bf, iso: 'ISO 5807 Direct Storage' },
  };

  const SAMPLE_TEMPLATES = {
    gateway_auth: {
      name: 'VPS Gateway Auth Flow (ISO 5807)',
      nodes: [
        { id: 'n1', type: 'terminator', label: 'Client HTTP Request', detail: 'Browser / API Client' },
        { id: 'n2', type: 'io',         label: 'Nginx auth_request',  detail: 'Subrequest /gateway/verify.php' },
        { id: 'n3', type: 'decision',   label: 'Session Valid?',      detail: 'Check PHP session cookie' },
        { id: 'n4', type: 'process',    label: 'Redirect Login Page', detail: '302 -> /gateway/login.php' },
        { id: 'n5', type: 'decision',   label: 'App Authorized?',     detail: 'Check user_app_permissions' },
        { id: 'n6', type: 'process',    label: 'Render 403 Error',    detail: 'Per-app Access Denied page' },
        { id: 'n7', type: 'database',   label: 'gateway_auth MySQL',  detail: 'users, applications, audit' },
        { id: 'n8', type: 'terminator', label: 'Serve Target App',    detail: '200 OK -> Vis_IDE / M3moria' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'HTTPS' },
        { from: 'n2', to: 'n3', label: 'verify' },
        { from: 'n3', to: 'n4', label: 'NO (401)' },
        { from: 'n3', to: 'n5', label: 'YES' },
        { from: 'n5', to: 'n6', label: 'NO (403)' },
        { from: 'n5', to: 'n7', label: 'query' },
        { from: 'n5', to: 'n8', label: 'YES (200)' },
      ],
    },
    m3moria_med: {
      name: 'M3moria Medicine Fail-Safe Flow',
      nodes: [
        { id: 'm1', type: 'terminator', label: 'Medicine Alert Due',  detail: 'T+0m scheduled trigger' },
        { id: 'm2', type: 'io',         label: 'Android + Calendar',  detail: 'Exact Alarm + ICS Reminder' },
        { id: 'm3', type: 'decision',   label: 'Verified Closed?',    detail: 'Explicit dose confirmation' },
        { id: 'm4', type: 'process',    label: 'Escalate T+5 / T+15', detail: 'Node.js Active Sync push' },
        { id: 'm5', type: 'database',   label: 'm3moria_alert_sync',  detail: 'MySQL canonical vault state' },
        { id: 'm6', type: 'terminator', label: 'Dose Logged & Safe',  detail: 'state = verified_closed' },
      ],
      edges: [
        { from: 'm1', to: 'm2', label: 'trigger' },
        { from: 'm2', to: 'm3', label: 'check' },
        { from: 'm3', to: 'm4', label: 'NO' },
        { from: 'm4', to: 'm2', label: 'retry' },
        { from: 'm3', to: 'm5', label: 'YES' },
        { from: 'm5', to: 'm6', label: 'done' },
      ],
    },
  };

  /**
   * Standards-based static parser: converts any open project's files map
   * ({ "path/file.ext": "code..." }) into an ISO 5807 system flowchart graph.
   */
  function parseProjectToFlowchart(projectName, filesMap) {
    const nodes = [];
    const edges = [];
    const entries = Object.entries(filesMap || {});
    const seenIds = new Set();

    const addNode = (id, type, label, detail, file = '') => {
      if (seenIds.has(id)) return id;
      seenIds.add(id);
      nodes.push({ id, type, label: String(label).slice(0, 28), detail: String(detail || ''), file });
      return id;
    };

    const startId = addNode('start', 'terminator', `Start: ${projectName || 'Project'}`, 'Application entry point');

    const ioNodes = [];
    const decisionNodes = [];
    const processNodes = [];
    const dbNodes = [];

    for (const [filePath, rawContent] of entries) {
      const code = String(rawContent || '');
      const base = filePath.split('/').pop() || filePath;
      const lower = filePath.toLowerCase();

      // 1. SQL / Database tables
      const tblRe = /CREATE\s+TABLE(?:\s+IF\s+NOT\s+EXISTS)?\s+`?([A-Za-z0-9_]+)`?/gi;
      let m;
      while ((m = tblRe.exec(code)) !== null && dbNodes.length < 6) {
        const nid = addNode('db_' + m[1], 'database', `Table: ${m[1]}`, `Schema in ${filePath}`, filePath);
        dbNodes.push(nid);
      }

      // 2. HTTP / API / WebSocket / UI Input-Output
      if (/api|route|endpoint|fetch\(|XMLHttpRequest|WebSocket|POST|GET/i.test(code) && ioNodes.length < 5) {
        const nid = addNode('io_' + base, 'io', `I/O: ${base}`, `Network / API interface in ${filePath}`, filePath);
        ioNodes.push(nid);
      }

      // 3. Auth / Validation / Decision gates
      if (/require_login|auth_request|verify_csrf|is_admin|password_verify|switch\s*\(|if\s*\(/i.test(code) && decisionNodes.length < 5) {
        let gateLabel = `Check: ${base}`;
        if (/require_login|auth_request|password_verify/i.test(code)) gateLabel = `Auth Gate: ${base}`;
        else if (/verify_csrf/i.test(code)) gateLabel = `CSRF Check: ${base}`;
        const nid = addNode('dec_' + base, 'decision', gateLabel, `Branch / guard logic in ${filePath}`, filePath);
        decisionNodes.push(nid);
      }

      // 4. Functions / Classes / Core Processes
      const fnRe = /(?:function\s+([A-Za-z0-9_]+)|class\s+([A-Za-z0-9_]+)|def\s+([A-Za-z0-9_]+))/g;
      let fnCount = 0;
      while ((m = fnRe.exec(code)) !== null && processNodes.length < 8 && fnCount < 2) {
        const name = m[1] || m[2] || m[3];
        if (!name || name.startsWith('_')) continue;
        const nid = addNode('fn_' + base + '_' + name, 'process', `${name}()`, `Defined in ${filePath}`, filePath);
        processNodes.push(nid);
        fnCount++;
      }

      // Fallback if file is HTML/CSS/etc. with no functions
      if (fnCount === 0 && !lower.endsWith('.sql') && processNodes.length < 6) {
        const nid = addNode('mod_' + base, 'process', `Module: ${base}`, `Source file ${filePath}`, filePath);
        processNodes.push(nid);
      }
    }

    // Wire ISO 5807 layered flow: Start -> I/O -> Decisions -> Processes -> Databases -> End
    const layer1 = ioNodes.length ? ioNodes : (decisionNodes.length ? decisionNodes : processNodes);
    layer1.forEach((id) => edges.push({ from: startId, to: id, label: 'init' }));

    if (ioNodes.length && decisionNodes.length) {
      ioNodes.forEach((ioId, idx) => edges.push({ from: ioId, to: decisionNodes[idx % decisionNodes.length], label: 'validate' }));
    }
    if (decisionNodes.length && processNodes.length) {
      decisionNodes.forEach((dId, idx) => edges.push({ from: dId, to: processNodes[idx % processNodes.length], label: 'PASS' }));
    } else if (ioNodes.length && processNodes.length) {
      ioNodes.forEach((ioId, idx) => edges.push({ from: ioId, to: processNodes[idx % processNodes.length], label: 'handle' }));
    }
    if (processNodes.length && dbNodes.length) {
      processNodes.forEach((pId, idx) => {
        if (idx < dbNodes.length || idx % 2 === 0) {
          edges.push({ from: pId, to: dbNodes[idx % dbNodes.length], label: 'SQL' });
        }
      });
    }

    const endId = addNode('end', 'terminator', 'Response / Output', 'Completed execution cycle');
    const finalLayer = dbNodes.length ? dbNodes : (processNodes.length ? processNodes : layer1);
    finalLayer.slice(0, 4).forEach((id) => edges.push({ from: id, to: endId, label: 'return' }));

    return { name: `${projectName || 'Active Project'} — Auto ISO Flowchart`, nodes, edges };
  }

  /**
   * Collects prominent variable & data identifiers across all open project files
   * for autocomplete suggestions in the Variable Route Search form.
   */
  function discoverProjectVariables(filesMap) {
    const counts = new Map();
    const stop = new Set(['this', 'true', 'false', 'null', 'undefined', 'function', 'return', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'class', 'new', 'async', 'await', 'try', 'catch', 'import', 'export', 'from', 'string', 'array', 'int', 'bool', 'void']);
    for (const raw of Object.values(filesMap || {})) {
      const code = String(raw || '');
      // PHP $variables
      for (const m of code.matchAll(/\$[A-Za-z_][A-Za-z0-9_]{1,36}/g)) {
        const name = m[0];
        if (name === '$this') continue;
        counts.set(name, (counts.get(name) || 0) + 1);
      }
      // JS/TS/Python declarations (const/let/var name = ...)
      for (const m of code.matchAll(/\b(?:const|let|var)\s+([A-Za-z_][A-Za-z0-9_]{2,32})\b/g)) {
        const name = m[1];
        if (!stop.has(name)) counts.set(name, (counts.get(name) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 40)
      .map(([name]) => name);
  }

  /**
   * Traces a variable or data symbol's route across all files in the open project
   * and generates a chronological/lifecycle ISO 5807 3D data-flow graph.
   */
  function traceVariableDataRoute(projectName, filesMap, rawQuery) {
    const query = String(rawQuery || '').trim();
    if (!query) return null;
    const bare = query.replace(/^\$/, '');
    const esc = bare.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const symRe = new RegExp(`(?:\\$|\\b)${esc}\\b`, 'i');

    const hops = [];
    for (const [filePath, rawContent] of Object.entries(filesMap || {})) {
      const lines = String(rawContent || '').split(/\r?\n/);
      const base = filePath.split('/').pop() || filePath;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith('//') || line.startsWith('/*') || line.startsWith('*') || line.startsWith('#')) continue;
        if (!symRe.test(line)) continue;

        let type = 'process';
        let role = 'transform';
        let stageRank = 2;

        if (/\$_(POST|GET|REQUEST|SESSION|SERVER|COOKIE)|req\.(body|query|params)|function\s+[A-Za-z0-9_]+\s*\([^)]*$/i.test(line) || (line.startsWith('function ') && line.includes('('))) {
          type = 'terminator';
          role = 'input / param';
          stageRank = 0;
        } else if (/\b(SELECT|INSERT|UPDATE|DELETE|CREATE\s+TABLE|prepare\(|execute\(|query\(|PDO)\b/i.test(line)) {
          type = 'database';
          role = /\b(INSERT|UPDATE|DELETE)\b/i.test(line) ? 'DB write' : 'DB read';
          stageRank = 3;
        } else if (/\b(if|elseif|switch|assert|verify|hash_equals|password_verify|empty|isset)\b/i.test(line)) {
          type = 'decision';
          role = 'guard / branch';
          stageRank = 1;
        } else if (/\b(return|echo|json_encode|header\(|fetch\(|curl_|sealField|encrypt|decrypt|send|emit)\b/i.test(line)) {
          type = 'io';
          role = /\b(sealField|encrypt|decrypt)\b/i.test(line) ? 'crypto seal' : 'output / I/O';
          stageRank = 4;
        } else if (new RegExp(`(?:\\$|\\b)${esc}\\s*(?:=|\\.=|\\+=)`, 'i').test(line)) {
          type = 'process';
          role = 'assign / mutate';
          stageRank = 2;
        }

        hops.push({
          id: `hop_${hops.length + 1}`,
          type,
          role,
          stageRank,
          file: filePath,
          lineNum: i + 1,
          label: `${base}:${i + 1} (${role})`,
          detail: line.slice(0, 140),
          snippet: line.slice(0, 110),
        });
        if (hops.length >= 24) break;
      }
      if (hops.length >= 24) break;
    }

    if (!hops.length) {
      return {
        name: `Variable Trace: ${query} (0 matches)`,
        query,
        hops: [],
        nodes: [{ id: 'none', type: 'terminator', label: `Not found: ${query}`, detail: 'No matching references in open project files.' }],
        edges: [],
      };
    }

    // Order hops along lifecycle stages while preserving file/line order within each stage
    hops.sort((a, b) => (a.stageRank - b.stageRank) || a.file.localeCompare(b.file) || (a.lineNum - b.lineNum));

    const nodes = [
      { id: 'v_origin', type: 'terminator', label: `Trace: ${query}`, detail: `${hops.length} data-flow hops across ${projectName || 'Project'}` },
      ...hops.map((h) => ({ id: h.id, type: h.type, label: h.label, detail: h.detail, file: `${h.file}:${h.lineNum}` })),
    ];

    const edges = [];
    let prevId = 'v_origin';
    for (const h of hops) {
      edges.push({ from: prevId, to: h.id, label: h.role });
      prevId = h.id;
    }

    return {
      name: `Data Route: ${query} (${hops.length} hops)`,
      query,
      hops,
      nodes,
      edges,
    };
  }

  function toMermaid(graph) {
    const lines = ['flowchart TD'];
    for (const n of graph.nodes) {
      const safe = n.label.replace(/"/g, "'");
      if (n.type === 'terminator') lines.push(`  ${n.id}(["${safe}"])`);
      else if (n.type === 'decision') lines.push(`  ${n.id}{"${safe}"}`);
      else if (n.type === 'io') lines.push(`  ${n.id}[/"${safe}"/]`);
      else if (n.type === 'database') lines.push(`  ${n.id}[("${safe}")]`);
      else lines.push(`  ${n.id}["${safe}"]`);
    }
    for (const e of graph.edges) {
      lines.push(e.label ? `  ${e.from} -->|${e.label}| ${e.to}` : `  ${e.from} --> ${e.to}`);
    }
    return lines.join('\n');
  }

  class VisIdeFlowchartPanel {
    constructor(options = {}) {
      this.getProjectState = options.getProjectState || (() => null);
      this.onNodeSelect = options.onNodeSelect || null;
      this.embedded = Boolean(options.flowchartMount || options.testingMount);
      this.flowchartMount = options.flowchartMount || null;
      this.testingMount = options.testingMount || null;
      this.mode = 'auto'; // 'auto' | 'standalone'
      this.view2d = false;
      this.graph = SAMPLE_TEMPLATES.gateway_auth;
      this.lastHash = '';
      this.lastTestHash = '';
      this.selectedNode = null;
      this.isOpen = false;
      this.threeLoaded = false;
      this.THREE = null;
      this.nodeMeshes = [];
      this.overlayEl = null;
      this.autoTimer = null;
      this._injectStyles();
      if (this.embedded) {
        if (this.flowchartMount) this._buildEmbeddedFlowchart(this.flowchartMount);
        if (this.testingMount) this._buildEmbeddedTesting(this.testingMount);
      } else {
        this._buildOverlay();
      }
    }

    _injectStyles() {
      if (document.getElementById('fc3d-shared-styles')) return;
      const style = document.createElement('style');
      style.id = 'fc3d-shared-styles';
      style.textContent = `
        #fc3d-overlay {
          position: fixed; inset: 0; z-index: 9999;
          background: rgba(6, 9, 14, 0.94);
          backdrop-filter: blur(10px);
          display: none; flex-direction: column;
          color: #e6edf3; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        }
        #fc3d-overlay.is-open { display: flex; }
        .fc3d-embed-shell {
          display: flex; flex-direction: column; flex: 1; min-height: 0; height: 100%;
          color: #e6edf3; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        }
        .fc3d-bar {
          display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
          gap: 10px; padding: 10px 16px;
          background: #0d1219; border-bottom: 1px solid #243342;
        }
        .fc3d-title { font-family: ui-monospace, monospace; font-weight: 700; color: #48DA9B; font-size: 0.95rem; }
        .fc3d-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        .fc3d-btn {
          background: #16212a; color: #d8e6df; border: 1px solid #2b473c;
          border-radius: 6px; padding: 5px 10px; font-size: 12px; font-weight: 600; cursor: pointer;
        }
        .fc3d-btn:hover { background: rgba(72,218,155,0.18); border-color: #48DA9B; color: #fff; }
        .fc3d-btn.primary { background: #48DA9B; color: #08120e; border-color: #48DA9B; }
        .fc3d-btn.danger { border-color: #ff6b6b; color: #ff9c9c; }
        .fc3d-body { flex: 1; display: grid; grid-template-columns: 1fr 330px; min-height: 0; }
        #fc3d-stage { position: relative; width: 100%; height: 100%; min-height: 420px; overflow: hidden; background: #070b10; }
        .fc3d-side {
          background: #0d1219; border-left: 1px solid #243342; padding: 14px;
          overflow-y: auto; display: flex; flex-direction: column; gap: 12px; font-size: 13px;
        }
        .fc3d-test-grid {
          flex: 1; min-height: 0; overflow-y: auto; padding: 18px;
          display: grid; grid-template-columns: 360px 1fr; gap: 16px; align-items: start;
          background: #070b10;
        }
        .fc3d-card { background: #121922; border: 1px solid #22303e; border-radius: 8px; padding: 12px 14px; }
        .fc3d-card h4 { margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; color: #48DA9B; font-family: ui-monospace, monospace; }
        .fc3d-input, .fc3d-select {
          width: 100%; background: #0a0f15; color: #e6edf3; border: 1px solid #293645;
          border-radius: 6px; padding: 6px 8px; font-size: 12px; margin-bottom: 6px;
        }
        .fc3d-legend { display: flex; flex-wrap: wrap; gap: 6px; }
        .fc3d-pill { font-size: 11px; padding: 2px 7px; border-radius: 999px; border: 1px solid; font-weight: 600; }
        @media (max-width: 960px) {
          .fc3d-body, .fc3d-test-grid { grid-template-columns: 1fr; }
        }
      `;
      document.head.appendChild(style);
    }

    _buildEmbeddedFlowchart(mountEl) {
      mountEl.className = 'fc3d-embed-shell';
      mountEl.innerHTML = `
        <div class="fc3d-bar">
          <div class="fc3d-row">
            <span class="fc3d-title">&gt;_ THREE.JS ISO 5807 SYSTEM FLOWCHART</span>
            <span id="fc3d-status" style="font-size:12px;color:#93a1b1;">Ready</span>
          </div>
          <div class="fc3d-row">
            <button class="fc3d-btn primary" id="fc3d-mode-auto">Live Project Auto-Sync</button>
            <button class="fc3d-btn" id="fc3d-mode-standalone">Standalone / Open Flowchart</button>
            <button class="fc3d-btn" id="fc3d-view-toggle">Switch to 2D Top-Down</button>
            <button class="fc3d-btn" id="fc3d-reset-cam">Reset Camera</button>
            <button class="fc3d-btn" id="fc3d-export-mermaid">Copy Mermaid</button>
            <button class="fc3d-btn" id="fc3d-export-json">Export JSON</button>
          </div>
        </div>
        <div class="fc3d-body">
          <div id="fc3d-stage"></div>
          <aside class="fc3d-side">
            <div class="fc3d-card">
              <h4>ISO 5807 Legend</h4>
              <div class="fc3d-legend">
                <span class="fc3d-pill" style="color:#48DA9B;border-color:#48DA9B;">Terminator</span>
                <span class="fc3d-pill" style="color:#4cc2ff;border-color:#4cc2ff;">Process</span>
                <span class="fc3d-pill" style="color:#f0b429;border-color:#f0b429;">Decision</span>
                <span class="fc3d-pill" style="color:#b388ff;border-color:#b388ff;">Data I/O</span>
                <span class="fc3d-pill" style="color:#2dd4bf;border-color:#2dd4bf;">Database</span>
              </div>
            </div>
            <div class="fc3d-card">
              <h4>Variable &amp; Data Route Search</h4>
              <form id="fc3d-var-form" style="margin:0;">
                <input class="fc3d-input" id="fc3d-var-input" list="fc3d-var-datalist" placeholder="Trace variable (e.g. $userId, $sealed, state)" autocomplete="off">
                <datalist id="fc3d-var-datalist"></datalist>
                <div class="fc3d-row">
                  <button type="submit" class="fc3d-btn primary" style="flex:1;">Trace Route</button>
                  <button type="button" class="fc3d-btn" id="fc3d-var-clear">Full Flow</button>
                </div>
              </form>
              <div id="fc3d-var-trail" style="margin-top:8px;max-height:175px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;font-size:11px;"></div>
            </div>
            <div class="fc3d-card">
              <h4>Selected Node Inspector</h4>
              <div id="fc3d-inspector" style="color:#93a1b1;font-size:12px;">Click any 3D shape in the flowchart to inspect details or jump to its file.</div>
            </div>
            <div class="fc3d-card">
              <h4>Open Template / Import JSON</h4>
              <select class="fc3d-select" id="fc3d-tpl-select">
                <option value="gateway_auth">VPS Gateway Auth Flow</option>
                <option value="m3moria_med">M3moria Medicine Fail-Safe</option>
              </select>
              <div class="fc3d-row">
                <button class="fc3d-btn" id="fc3d-load-tpl" style="flex:1;">Load Template</button>
                <label class="fc3d-btn" style="flex:1;text-align:center;">
                  Open .json <input type="file" id="fc3d-import-file" accept=".json" style="display:none;">
                </label>
              </div>
            </div>
            <div class="fc3d-card">
              <h4>Add Flowchart Node</h4>
              <select class="fc3d-select" id="fc3d-add-type">
                <option value="process">Process (Rectangle)</option>
                <option value="decision">Decision (Diamond)</option>
                <option value="io">Data / API I/O (Parallelogram)</option>
                <option value="database">Database (Cylinder)</option>
                <option value="terminator">Terminator (Start/End)</option>
              </select>
              <input class="fc3d-input" id="fc3d-add-label" placeholder="Node label (e.g. Validate Token)">
              <input class="fc3d-input" id="fc3d-add-detail" placeholder="Notes / file reference (optional)">
              <button class="fc3d-btn primary" id="fc3d-add-btn" style="width:100%;">+ Add &amp; Link Node</button>
            </div>
          </aside>
        </div>
      `;
      this._bindFlowchartUi();
    }

    _buildEmbeddedTesting(mountEl) {
      mountEl.className = 'fc3d-embed-shell';
      mountEl.innerHTML = `
        <div class="fc3d-bar">
          <div class="fc3d-row">
            <span class="fc3d-title">&gt;_ UNIT, AUTOMATION &amp; SECURITY TESTING SUITE</span>
            <span id="fc3d-test-project-pill" class="fc3d-pill" style="color:#48DA9B;border-color:#48DA9B;">Auto-Sync Active</span>
          </div>
          <div class="fc3d-row">
            <button class="fc3d-btn primary" id="fc3d-run-tests">▶ Run All Project Tests</button>
            <button class="fc3d-btn" id="fc3d-export-tests">Export Suite &amp; Results (.json)</button>
          </div>
        </div>
        <div class="fc3d-test-grid">
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="fc3d-card">
              <h4>Result Analytics &amp; Pass Trend</h4>
              <div id="fc3d-test-analytics" style="padding:8px 10px;border-radius:6px;background:#0a0f15;border:1px solid #22303e;font-size:12px;color:#b8c5d2;">
                Flip to Testing or click Run to analyze the open project.
              </div>
            </div>
            <div class="fc3d-card">
              <h4>Auto-Detected Project Test Files</h4>
              <div id="fc3d-detected-test-files" style="font-size:12px;color:#93a1b1;">Scanning open project...</div>
            </div>
            <div class="fc3d-card">
              <h4>Add Stored Unit / Automation Test</h4>
              <form id="fc3d-test-add-form" style="margin:0;">
                <input class="fc3d-input" id="fc3d-t-name" placeholder="Test name (e.g. Auth guard present)">
                <select class="fc3d-select" id="fc3d-t-kind">
                  <option value="variable_route">Variable Route Check (reaches stage)</option>
                  <option value="static_must_contain">Static Rule: Project Must Contain</option>
                  <option value="static_must_not_contain">Static Rule: Must NOT Contain</option>
                  <option value="js_unit">JS Unit Assertion (expect API)</option>
                </select>
                <input class="fc3d-input" id="fc3d-t-expr" placeholder="Variable ($userId), pattern, or JS expression">
                <select class="fc3d-select" id="fc3d-t-stage">
                  <option value="any">Stage: Any match</option>
                  <option value="decision">Stage: Decision / Auth Guard</option>
                  <option value="database">Stage: Database Read/Write</option>
                  <option value="io">Stage: Output / Crypto / API</option>
                </select>
                <button type="submit" class="fc3d-btn primary" style="width:100%;">Save Test to Project</button>
              </form>
            </div>
            <div class="fc3d-card">
              <h4>Stored Project Tests</h4>
              <div id="fc3d-saved-tests" style="display:flex;flex-direction:column;gap:5px;font-size:12px;"></div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="fc3d-card">
              <h4>Live Security &amp; Unit / Automation Test Results</h4>
              <div id="fc3d-test-results" style="display:flex;flex-direction:column;gap:6px;font-size:12px;font-family:monospace;"></div>
            </div>
          </div>
        </div>
      `;
      this._bindTestingUi();
    }

    async activateFlowchartWall() {
      this.isOpen = true;
      if (!this.threeLoaded) await this._initThree();
      const stage = document.getElementById('fc3d-stage');
      if (stage && this.renderer && this.camera && stage.clientWidth > 0 && stage.clientHeight > 0) {
        this.camera.aspect = stage.clientWidth / stage.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(stage.clientWidth, stage.clientHeight);
      }
      if (this.mode === 'auto') this.syncFromProject(true);
      else this._renderGraph();
      clearInterval(this.autoTimer);
      this.autoTimer = setInterval(() => {
        if (this.isOpen && this.mode === 'auto') this.syncFromProject(false);
      }, 2200);
    }

    activateTestingWall() {
      this.isOpen = false;
      this._renderSavedTests();
      const ps = this.getProjectState();
      const pill = document.getElementById('fc3d-test-project-pill');
      if (pill && ps?.projectName) pill.textContent = `Project: ${ps.projectName}`;
      this.runBuiltInTests();
    }

    deactivateWalls() {
      this.isOpen = false;
      clearInterval(this.autoTimer);
    }

    _buildOverlay() {
      const style = document.createElement('style');
      style.textContent = `
        #fc3d-overlay {
          position: fixed; inset: 0; z-index: 9999;
          background: rgba(6, 9, 14, 0.94);
          backdrop-filter: blur(10px);
          display: none; flex-direction: column;
          color: #e6edf3; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        }
        #fc3d-overlay.is-open { display: flex; }
        .fc3d-bar {
          display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
          gap: 10px; padding: 10px 16px;
          background: #0d1219; border-bottom: 1px solid #243342;
        }
        .fc3d-title { font-family: ui-monospace, monospace; font-weight: 700; color: #48DA9B; font-size: 0.95rem; }
        .fc3d-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
        .fc3d-btn {
          background: #16212a; color: #d8e6df; border: 1px solid #2b473c;
          border-radius: 6px; padding: 5px 10px; font-size: 12px; font-weight: 600; cursor: pointer;
        }
        .fc3d-btn:hover { background: rgba(72,218,155,0.18); border-color: #48DA9B; color: #fff; }
        .fc3d-btn.primary { background: #48DA9B; color: #08120e; border-color: #48DA9B; }
        .fc3d-btn.danger { border-color: #ff6b6b; color: #ff9c9c; }
        .fc3d-body { flex: 1; display: grid; grid-template-columns: 1fr 310px; min-height: 0; }
        #fc3d-stage { position: relative; width: 100%; height: 100%; overflow: hidden; background: #070b10; }
        .fc3d-side {
          background: #0d1219; border-left: 1px solid #243342; padding: 14px;
          overflow-y: auto; display: flex; flex-direction: column; gap: 12px; font-size: 13px;
        }
        .fc3d-card { background: #121922; border: 1px solid #22303e; border-radius: 8px; padding: 10px 12px; }
        .fc3d-card h4 { margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; color: #48DA9B; font-family: ui-monospace, monospace; }
        .fc3d-input, .fc3d-select {
          width: 100%; background: #0a0f15; color: #e6edf3; border: 1px solid #293645;
          border-radius: 6px; padding: 6px 8px; font-size: 12px; margin-bottom: 6px;
        }
        .fc3d-legend { display: flex; flex-wrap: wrap; gap: 6px; }
        .fc3d-pill { font-size: 11px; padding: 2px 7px; border-radius: 999px; border: 1px solid; font-weight: 600; }
        @media (max-width: 900px) { .fc3d-body { grid-template-columns: 1fr; grid-template-rows: 1fr 240px; } }
      `;
      document.head.appendChild(style);

      const el = document.createElement('div');
      el.id = 'fc3d-overlay';
      el.innerHTML = `
        <div class="fc3d-bar">
          <div class="fc3d-row">
            <span class="fc3d-title">&gt;_ THREE.JS ISO 5807 SYSTEM FLOWCHART</span>
            <span id="fc3d-status" style="font-size:12px;color:#93a1b1;">Ready</span>
          </div>
          <div class="fc3d-row">
            <button class="fc3d-btn primary" id="fc3d-mode-auto">Live Project Auto-Sync</button>
            <button class="fc3d-btn" id="fc3d-mode-standalone">Standalone / Open Flowchart</button>
            <button class="fc3d-btn" id="fc3d-view-toggle">Switch to 2D Top-Down</button>
            <button class="fc3d-btn" id="fc3d-reset-cam">Reset Camera</button>
            <button class="fc3d-btn" id="fc3d-export-mermaid">Copy Mermaid</button>
            <button class="fc3d-btn" id="fc3d-export-json">Export JSON</button>
            <button class="fc3d-btn danger" id="fc3d-close">✕ Close</button>
          </div>
        </div>
        <div class="fc3d-body">
          <div id="fc3d-stage"></div>
          <aside class="fc3d-side">
            <div class="fc3d-card">
              <h4>ISO 5807 Legend</h4>
              <div class="fc3d-legend">
                <span class="fc3d-pill" style="color:#48DA9B;border-color:#48DA9B;">Terminator</span>
                <span class="fc3d-pill" style="color:#4cc2ff;border-color:#4cc2ff;">Process</span>
                <span class="fc3d-pill" style="color:#f0b429;border-color:#f0b429;">Decision</span>
                <span class="fc3d-pill" style="color:#b388ff;border-color:#b388ff;">Data I/O</span>
                <span class="fc3d-pill" style="color:#2dd4bf;border-color:#2dd4bf;">Database</span>
              </div>
            </div>

            <div class="fc3d-card">
              <h4>Variable &amp; Data Route Search</h4>
              <form id="fc3d-var-form" style="margin:0;">
                <input class="fc3d-input" id="fc3d-var-input" list="fc3d-var-datalist" placeholder="Trace variable (e.g. $userId, $sealed, state)" autocomplete="off">
                <datalist id="fc3d-var-datalist"></datalist>
                <div class="fc3d-row">
                  <button type="submit" class="fc3d-btn primary" style="flex:1;">Trace Route</button>
                  <button type="button" class="fc3d-btn" id="fc3d-var-clear">Full Flow</button>
                </div>
              </form>
              <div id="fc3d-var-trail" style="margin-top:8px;max-height:175px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;font-size:11px;"></div>
            </div>

            <div class="fc3d-card">
              <h4>Selected Node Inspector</h4>
              <div id="fc3d-inspector" style="color:#93a1b1;font-size:12px;">Click any 3D shape in the flowchart to inspect details or jump to its file.</div>
            </div>

            <div class="fc3d-card">
              <h4>Open Template / Import JSON</h4>
              <select class="fc3d-select" id="fc3d-tpl-select">
                <option value="gateway_auth">VPS Gateway Auth Flow</option>
                <option value="m3moria_med">M3moria Medicine Fail-Safe</option>
              </select>
              <div class="fc3d-row" style="margin-bottom:8px;">
                <button class="fc3d-btn" id="fc3d-load-tpl" style="flex:1;">Load Template</button>
                <label class="fc3d-btn" style="flex:1;text-align:center;">
                  Open .json <input type="file" id="fc3d-import-file" accept=".json" style="display:none;">
                </label>
              </div>
            </div>

            <div class="fc3d-card">
              <h4>Add Flowchart Node</h4>
              <select class="fc3d-select" id="fc3d-add-type">
                <option value="process">Process (Rectangle)</option>
                <option value="decision">Decision (Diamond)</option>
                <option value="io">Data / API I/O (Parallelogram)</option>
                <option value="database">Database (Cylinder)</option>
                <option value="terminator">Terminator (Start/End)</option>
              </select>
              <input class="fc3d-input" id="fc3d-add-label" placeholder="Node label (e.g. Validate Token)">
              <input class="fc3d-input" id="fc3d-add-detail" placeholder="Notes / file reference (optional)">
              <button class="fc3d-btn primary" id="fc3d-add-btn" style="width:100%;">+ Add &amp; Link Node</button>
            </div>

            <div class="fc3d-card">
              <h4>Unit &amp; Automation Testing Panel</h4>
              <div id="fc3d-test-analytics" style="margin-bottom:8px;padding:7px 8px;border-radius:6px;background:#0a0f15;border:1px solid #22303e;font-size:11px;color:#b8c5d2;">
                No test runs recorded yet.
              </div>
              <div class="fc3d-row" style="margin-bottom:8px;">
                <button class="fc3d-btn primary" id="fc3d-run-tests" style="flex:1;">Run All Tests</button>
                <button class="fc3d-btn" id="fc3d-export-tests">Export</button>
              </div>
              <details style="margin-bottom:8px;">
                <summary style="cursor:pointer;color:#48DA9B;font-size:11px;font-weight:700;">+ Add Stored Unit / Automation Test</summary>
                <form id="fc3d-test-add-form" style="margin-top:6px;">
                  <input class="fc3d-input" id="fc3d-t-name" placeholder="Test name (e.g. No raw eval)">
                  <select class="fc3d-select" id="fc3d-t-kind">
                    <option value="variable_route">Variable Route Check (reaches stage)</option>
                    <option value="static_must_contain">Static Rule: Project Must Contain</option>
                    <option value="static_must_not_contain">Static Rule: Must NOT Contain</option>
                    <option value="js_unit">JS Unit Assertion (expect API)</option>
                  </select>
                  <input class="fc3d-input" id="fc3d-t-expr" placeholder="Variable ($userId), pattern, or JS expression">
                  <select class="fc3d-select" id="fc3d-t-stage">
                    <option value="any">Stage: Any match</option>
                    <option value="decision">Stage: Decision / Auth Guard</option>
                    <option value="database">Stage: Database Read/Write</option>
                    <option value="io">Stage: Output / Crypto / API</option>
                  </select>
                  <button type="submit" class="fc3d-btn primary" style="width:100%;">Save Test</button>
                </form>
              </details>
              <div id="fc3d-saved-tests" style="margin-bottom:8px;display:flex;flex-direction:column;gap:4px;font-size:11px;"></div>
              <div id="fc3d-test-results" style="display:flex;flex-direction:column;gap:4px;font-size:11px;font-family:monospace;max-height:190px;overflow-y:auto;"></div>
            </div>
          </aside>
        </div>
      `;
      document.body.appendChild(el);
      this.overlayEl = el;
      this._bindUi();
    }

    _bindUi() {
      this._bindFlowchartUi();
      this._bindTestingUi();
    }

    _bindFlowchartUi() {
      const q = (id) => document.getElementById(id);
      if (q('fc3d-close')) q('fc3d-close').onclick = () => this.close();
      if (q('fc3d-mode-auto')) q('fc3d-mode-auto').onclick = () => {
        this.mode = 'auto';
        q('fc3d-mode-auto').classList.add('primary');
        q('fc3d-mode-standalone')?.classList.remove('primary');
        this.syncFromProject(true);
      };
      if (q('fc3d-mode-standalone')) q('fc3d-mode-standalone').onclick = () => {
        this.mode = 'standalone';
        q('fc3d-mode-standalone').classList.add('primary');
        q('fc3d-mode-auto')?.classList.remove('primary');
        this._setStatus(`Standalone mode — ${this.graph.name}`);
      };
      if (q('fc3d-view-toggle')) q('fc3d-view-toggle').onclick = () => {
        this.view2d = !this.view2d;
        q('fc3d-view-toggle').textContent = this.view2d ? 'Switch to 3D Perspective' : 'Switch to 2D Top-Down';
        this._resetCamera();
      };
      if (q('fc3d-reset-cam')) q('fc3d-reset-cam').onclick = () => this._resetCamera();
      if (q('fc3d-export-mermaid')) q('fc3d-export-mermaid').onclick = async () => {
        const mmd = toMermaid(this.graph);
        try { await navigator.clipboard.writeText(mmd); this._setStatus('Copied Mermaid flowchart TD to clipboard!'); }
        catch { prompt('Mermaid Flowchart:', mmd); }
      };
      if (q('fc3d-export-json')) q('fc3d-export-json').onclick = () => {
        const blob = new Blob([JSON.stringify(this.graph, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (this.graph.name || 'flowchart').toLowerCase().replace(/[^a-z0-9]+/g, '_') + '.json';
        a.click();
      };
      if (q('fc3d-load-tpl')) q('fc3d-load-tpl').onclick = () => {
        const key = q('fc3d-tpl-select').value;
        this.mode = 'standalone';
        q('fc3d-mode-standalone')?.classList.add('primary');
        q('fc3d-mode-auto')?.classList.remove('primary');
        this.graph = JSON.parse(JSON.stringify(SAMPLE_TEMPLATES[key] || SAMPLE_TEMPLATES.gateway_auth));
        this._renderGraph();
      };
      if (q('fc3d-import-file')) q('fc3d-import-file').onchange = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        if (f.size > MAX_IMPORT_BYTES) {
          this._setStatus('Import rejected: file exceeds 1 MB safety limit.');
          return;
        }
        try {
          const parsed = JSON.parse(await f.text());
          const safe = sanitizeImportedGraph(parsed);
          if (safe) {
            this.mode = 'standalone';
            this.graph = safe;
            this._renderGraph();
            this._setStatus(`Loaded ${safe.nodes.length} nodes from ${f.name}`);
          } else {
            this._setStatus('Invalid flowchart JSON schema.');
          }
        } catch { this._setStatus('Invalid flowchart JSON file.'); }
      };
      if (q('fc3d-add-btn')) q('fc3d-add-btn').onclick = () => {
        const type = q('fc3d-add-type').value;
        const label = q('fc3d-add-label').value.trim();
        const detail = q('fc3d-add-detail').value.trim();
        if (!label) return;
        this.mode = 'standalone';
        q('fc3d-mode-standalone')?.classList.add('primary');
        q('fc3d-mode-auto')?.classList.remove('primary');
        const id = 'u_' + Date.now().toString(36);
        const prevId = this.selectedNode?.id || (this.graph.nodes.length ? this.graph.nodes[this.graph.nodes.length - 1].id : null);
        this.graph.nodes.push({ id, type, label, detail });
        if (prevId) this.graph.edges.push({ from: prevId, to: id, label: '' });
        q('fc3d-add-label').value = '';
        q('fc3d-add-detail').value = '';
        this._renderGraph();
      };

      const varForm = q('fc3d-var-form');
      if (varForm) {
        varForm.onsubmit = (e) => {
          e.preventDefault();
          this.traceVariable(q('fc3d-var-input').value);
        };
      }
      const varClear = q('fc3d-var-clear');
      if (varClear) {
        varClear.onclick = () => {
          q('fc3d-var-input').value = '';
          const trail = q('fc3d-var-trail');
          if (trail) trail.innerHTML = '';
          this.mode = 'auto';
          q('fc3d-mode-auto')?.classList.add('primary');
          q('fc3d-mode-standalone')?.classList.remove('primary');
          this.syncFromProject(true);
        };
      }
    }

    _bindTestingUi() {
      const q = (id) => document.getElementById(id);
      const runTestsBtn = q('fc3d-run-tests');
      if (runTestsBtn) {
        runTestsBtn.onclick = () => this.runBuiltInTests();
      }
      const expTestsBtn = q('fc3d-export-tests');
      if (expTestsBtn) {
        expTestsBtn.onclick = () => {
          const payload = { tests: this._loadStoredTests(), history: this._loadTestHistory() };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'vis_ide_test_suite_and_results.json';
          a.click();
        };
      }
      const addTestForm = q('fc3d-test-add-form');
      if (addTestForm) {
        addTestForm.onsubmit = (e) => {
          e.preventDefault();
          const name = q('fc3d-t-name').value.trim();
          const kind = q('fc3d-t-kind').value;
          const expr = q('fc3d-t-expr').value.trim();
          const stage = q('fc3d-t-stage').value;
          if (!name || !expr) return;
          const tests = this._loadStoredTests();
          tests.push({ id: 't_' + Date.now().toString(36), name: name.slice(0, 80), kind, expr: expr.slice(0, 300), stage });
          this._saveStoredTests(tests);
          q('fc3d-t-name').value = '';
          q('fc3d-t-expr').value = '';
          this._renderSavedTests();
          this._setStatus(`Saved test "${name}"`);
        };
      }
      this._renderSavedTests();
      this._renderTestAnalytics();
    }

    _testStorageKey() {
      const ps = this.getProjectState();
      const proj = String(ps?.projectName || 'default').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 48);
      return `vis_ide_tests_v1:${proj}`;
    }

    _loadStoredTests() {
      try {
        const raw = localStorage.getItem(this._testStorageKey());
        const arr = raw ? JSON.parse(raw) : null;
        if (Array.isArray(arr)) return arr;
      } catch {}
      return [
        { id: 'def_no_eval', name: 'Security: No raw eval()', kind: 'static_must_not_contain', expr: 'eval(', stage: 'any' },
        { id: 'def_var_db',  name: 'Data Flow: $pdo reaches DB', kind: 'variable_route', expr: '$pdo', stage: 'database' },
      ];
    }

    _saveStoredTests(arr) {
      try { localStorage.setItem(this._testStorageKey(), JSON.stringify(arr.slice(0, 60))); } catch {}
    }

    _loadTestHistory() {
      try {
        const raw = localStorage.getItem(this._testStorageKey() + ':history');
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch { return []; }
    }

    _saveTestHistory(entry) {
      const hist = this._loadTestHistory();
      hist.unshift(entry);
      try { localStorage.setItem(this._testStorageKey() + ':history', JSON.stringify(hist.slice(0, 20))); } catch {}
    }

    _renderSavedTests() {
      const el = document.getElementById('fc3d-saved-tests');
      if (!el) return;
      const tests = this._loadStoredTests();
      el.innerHTML = tests.map((t) =>
        `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 6px;border:1px solid #22303e;border-radius:4px;background:#0a0f15;">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escapeHtml(t.expr)}"><strong>${escapeHtml(t.name)}</strong> <span style="color:#7c90a1;">(${escapeHtml(t.kind)})</span></span>
          <button type="button" data-del-test="${escapeHtml(t.id)}" class="fc3d-btn danger" style="padding:1px 6px;font-size:10px;">✕</button>
        </div>`
      ).join('');
      el.querySelectorAll('[data-del-test]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-del-test');
          this._saveStoredTests(this._loadStoredTests().filter((x) => x.id !== id));
          this._renderSavedTests();
        });
      });
    }

    _renderTestAnalytics() {
      const el = document.getElementById('fc3d-test-analytics');
      if (!el) return;
      const hist = this._loadTestHistory();
      if (!hist.length) {
        el.textContent = 'No test runs recorded yet. Click "Run All Tests" to analyze.';
        return;
      }
      const cur = hist[0];
      const prev = hist[1] || null;
      const pct = cur.total ? Math.round((cur.passed / cur.total) * 100) : 0;
      const prevPct = prev && prev.total ? Math.round((prev.passed / prev.total) * 100) : null;
      const delta = prevPct !== null ? (pct - prevPct) : null;
      const deltaStr = delta === null ? '' : ` (${delta >= 0 ? '+' : ''}${delta}% vs prev)`;
      el.innerHTML = `
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <strong>Pass Rate: ${pct}%${escapeHtml(deltaStr)}</strong>
          <span>${cur.passed}/${cur.total} • ${cur.durationMs}ms</span>
        </div>
        <div style="height:6px;background:#1b2633;border-radius:999px;overflow:hidden;margin-bottom:4px;">
          <div style="width:${pct}%;height:100%;background:${pct === 100 ? '#48DA9B' : (pct >= 70 ? '#f0b429' : '#ff6b6b')};"></div>
        </div>
        <div style="color:#7c90a1;font-size:10px;">Runs stored: ${hist.length} • Last: ${escapeHtml(cur.ts)}</div>
      `;
    }

    runBuiltInTests() {
      const t0 = performance.now();
      const results = [];
      const assert = (name, cond, info = '') => results.push({ name, pass: Boolean(cond), info });

      const sampleFiles = {
        'api/login.php': '<?php\n$userId = $_POST["uid"];\nif (verify_csrf($userId)) {\n  $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ?");\n  return json_encode($userId);\n}',
        'sql/schema.sql': 'CREATE TABLE users (id INT PRIMARY KEY);',
      };

      // Built-in core & security checks
      const autoG = parseProjectToFlowchart('TestApp', sampleFiles);
      const types = new Set(autoG.nodes.map((n) => n.type));
      assert('ISO 5807 Auto-Parser', types.has('terminator') && types.has('decision') && types.has('database') && autoG.edges.length > 0, `${autoG.nodes.length} nodes`);

      const traced = traceVariableDataRoute('TestApp', sampleFiles, '$userId');
      assert('Variable Route Tracer', traced && traced.hops.length >= 3 && traced.edges.length === traced.hops.length, `${traced?.hops?.length || 0} hops`);

      const escOut = escapeHtml('<img src=x onerror=alert(1)>');
      assert('DOM XSS Escaping', !escOut.includes('<img') && escOut.includes('&lt;img'), 'escaped');

      const sanitized = sanitizeImportedGraph({ name: 'Big', nodes: Array.from({ length: 320 }, (_, i) => ({ id: `n${i}`, type: 'bad', label: 'X' })), edges: [] });
      assert('JSON Import Cap & Guard', sanitized && sanitized.nodes.length === MAX_GRAPH_NODES && sanitized.nodes[0].type === 'process', `cap ${MAX_GRAPH_NODES}`);

      const mmd = toMermaid(autoG);
      assert('Mermaid Export', mmd.startsWith('flowchart TD') && mmd.includes('-->'), `${mmd.split('\n').length} lines`);

      // Execute user-stored unit & automation tests against the live open project
      const ps = this.getProjectState() || { projectName: 'Sample', files: sampleFiles };
      const projectFiles = ps.files || {};
      const fileEntries = Object.entries(projectFiles);
      const allCode = Object.values(projectFiles).join('\n');

      // Auto-detect existing test files & live security posture of the open project
      const detectedTestFiles = fileEntries
        .map(([path]) => path)
        .filter((p) => /(?:^|\/)(?:test|spec|__tests__)|(?:\.test\.|\.spec\.|_test\.)/i.test(p));
      const detEl = document.getElementById('fc3d-detected-test-files');
      if (detEl) {
        detEl.innerHTML = detectedTestFiles.length
          ? detectedTestFiles.map((f) => `<div style="font-family:monospace;color:#48DA9B;">• ${escapeHtml(f)}</div>`).join('')
          : `<div style="color:#93a1b1;">No dedicated test files found in <code>${escapeHtml(ps.projectName || 'Project')}</code> — running auto-loaded Security + Data-Flow + Stored Unit suites.</div>`;
      }

      // Auto-loaded Project Security Scanner
      const hasRawSqlInterp = /\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^;\n]*\$[A-Za-z_]/i.test(allCode);
      const hasHardcodedKey = /(?:PRIVATE KEY|AKIA[0-9A-Z]{16}|password\s*=\s*['"][^'"]{6,}['"])/i.test(allCode);
      const hasRawEval = /\beval\s*\(/i.test(allCode);
      assert('Project Security: No raw eval()', !hasRawEval, hasRawEval ? 'eval() detected' : 'clean');
      assert('Project Security: No raw SQL $var interpolation', !hasRawSqlInterp, hasRawSqlInterp ? 'check prepared statements' : 'parameterized');
      assert('Project Security: No hardcoded secrets/keys', !hasHardcodedKey, hasHardcodedKey ? 'secret literal found' : 'clean');
      if (detectedTestFiles.length) {
        assert('Project Unit/Spec Files Loaded', true, `${detectedTestFiles.length} test file(s) discovered`);
      }
      const expect = {
        truthy: (v, msg) => { if (!v) throw new Error(msg || 'Expected truthy'); },
        equal: (a, b, msg) => { if (a !== b) throw new Error(msg || `Expected ${a} === ${b}`); },
        contains: (s, sub, msg) => { if (!String(s).includes(String(sub))) throw new Error(msg || `Missing "${sub}"`); },
      };

      for (const t of this._loadStoredTests()) {
        try {
          if (t.kind === 'static_must_contain') {
            const ok = allCode.includes(t.expr);
            assert(t.name, ok, ok ? 'found' : `missing "${t.expr}"`);
          } else if (t.kind === 'static_must_not_contain') {
            const ok = !allCode.includes(t.expr);
            assert(t.name, ok, ok ? 'clean' : `forbidden "${t.expr}" found`);
          } else if (t.kind === 'variable_route') {
            const tr = traceVariableDataRoute(ps.projectName, ps.files || {}, t.expr);
            const hops = tr?.hops || [];
            const ok = t.stage === 'any' ? hops.length > 0 : hops.some((h) => h.type === t.stage);
            assert(t.name, ok, `${hops.length} hops (${t.stage})`);
          } else if (t.kind === 'js_unit') {
            const fn = new Function('files', 'expect', t.expr);
            fn(ps.files || {}, expect);
            assert(t.name, true, 'unit passed');
          }
        } catch (err) {
          assert(t.name, false, String(err?.message || err).slice(0, 60));
        }
      }

      const durationMs = Math.max(1, Math.round(performance.now() - t0));
      const passed = results.filter((r) => r.pass).length;
      this._saveTestHistory({ ts: new Date().toLocaleTimeString(), passed, total: results.length, durationMs });
      this._renderTestAnalytics();

      const outEl = document.getElementById('fc3d-test-results');
      if (outEl) {
        outEl.innerHTML = results.map((r) =>
          `<div style="padding:4px 6px;border-radius:4px;border:1px solid ${r.pass ? '#285643' : '#6b2828'};background:${r.pass ? 'rgba(72,218,155,0.1)' : 'rgba(255,107,107,0.12)'};color:${r.pass ? '#48DA9B' : '#ff9c9c'};">
            [${r.pass ? 'PASS' : 'FAIL'}] ${escapeHtml(r.name)} ${r.info ? `(${escapeHtml(r.info)})` : ''}
          </div>`
        ).join('');
      }
      this._setStatus(`Tests complete: ${passed}/${results.length} passed (${durationMs}ms)`);
      return results;
    }

    traceVariable(query) {
      const qStr = String(query || '').trim();
      if (!qStr) return;
      const ps = this.getProjectState();
      if (!ps || !ps.files || !Object.keys(ps.files).length) {
        this._setStatus('Open a project first to trace variables.');
        return;
      }
      this.mode = 'standalone';
      document.getElementById('fc3d-mode-standalone')?.classList.add('primary');
      document.getElementById('fc3d-mode-auto')?.classList.remove('primary');
      const traced = traceVariableDataRoute(ps.projectName, ps.files, qStr);
      if (!traced) return;
      this.graph = traced;
      this._renderGraph();
      this._setStatus(`Traced "${qStr}" — ${traced.hops.length} data-flow hops`);

      const trail = document.getElementById('fc3d-var-trail');
      if (trail) {
        if (!traced.hops.length) {
          trail.innerHTML = `<div style="color:#ff9c9c;">No matches for <code>${escapeHtml(qStr)}</code> in open project files.</div>`;
        } else {
          trail.innerHTML = traced.hops.map((h, i) => {
            const meta = SHAPE_META[h.type] || SHAPE_META.process;
            return `<div data-hop-id="${escapeHtml(h.id)}" style="padding:5px 7px;border:1px solid #22303e;border-left:3px solid ${meta.color};border-radius:5px;background:#0a0f15;cursor:pointer;">
              <div style="display:flex;justify-content:space-between;gap:6px;">
                <strong style="color:#e6edf3;">${i + 1}. ${escapeHtml(h.file.split('/').pop())}:${h.lineNum}</strong>
                <span style="color:${meta.color};font-family:monospace;">${escapeHtml(h.role)}</span>
              </div>
              <div style="color:#93a1b1;font-family:monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(h.snippet)}</div>
            </div>`;
          }).join('');
          trail.querySelectorAll('[data-hop-id]').forEach((row) => {
            row.addEventListener('click', () => {
              const id = row.getAttribute('data-hop-id');
              const node = this.graph.nodes.find((n) => n.id === id);
              if (node) this._showInspector(node);
            });
          });
        }
      }
    }

    traceVariable(query) {
      const qStr = String(query || '').trim();
      if (!qStr) return;
      const ps = this.getProjectState();
      if (!ps || !ps.files || !Object.keys(ps.files).length) {
        this._setStatus('Open a project first to trace variables.');
        return;
      }
      this.mode = 'standalone';
      document.getElementById('fc3d-mode-standalone')?.classList.add('primary');
      document.getElementById('fc3d-mode-auto')?.classList.remove('primary');
      const traced = traceVariableDataRoute(ps.projectName, ps.files, qStr);
      if (!traced) return;
      this.graph = traced;
      this._renderGraph();
      this._setStatus(`Traced "${qStr}" — ${traced.hops.length} data-flow hops`);

      const trail = document.getElementById('fc3d-var-trail');
      if (trail) {
        if (!traced.hops.length) {
          trail.innerHTML = `<div style="color:#ff9c9c;">No matches for <code>${escapeHtml(qStr)}</code> in open project files.</div>`;
        } else {
          trail.innerHTML = traced.hops.map((h, i) => {
            const meta = SHAPE_META[h.type] || SHAPE_META.process;
            return `<div data-hop-id="${escapeHtml(h.id)}" style="padding:5px 7px;border:1px solid #22303e;border-left:3px solid ${meta.color};border-radius:5px;background:#0a0f15;cursor:pointer;">
              <div style="display:flex;justify-content:space-between;gap:6px;">
                <strong style="color:#e6edf3;">${i + 1}. ${escapeHtml(h.file.split('/').pop())}:${h.lineNum}</strong>
                <span style="color:${meta.color};font-family:monospace;">${escapeHtml(h.role)}</span>
              </div>
              <div style="color:#93a1b1;font-family:monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(h.snippet)}</div>
            </div>`;
          }).join('');
          trail.querySelectorAll('[data-hop-id]').forEach((row) => {
            row.addEventListener('click', () => {
              const id = row.getAttribute('data-hop-id');
              const node = this.graph.nodes.find((n) => n.id === id);
              if (node) this._showInspector(node);
            });
          });
        }
      }
    }

    _setStatus(text) {
      const el = document.getElementById('fc3d-status');
      if (el) el.textContent = text;
    }

    async open(mode = 'auto') {
      this.isOpen = true;
      this.mode = mode;
      this.overlayEl.classList.add('is-open');
      if (!this.threeLoaded) await this._initThree();
      if (this.mode === 'auto') this.syncFromProject(true);
      else this._renderGraph();

      clearInterval(this.autoTimer);
      this.autoTimer = setInterval(() => {
        if (this.isOpen && this.mode === 'auto') this.syncFromProject(false);
      }, 2200);
    }

    close() {
      this.isOpen = false;
      this.overlayEl.classList.remove('is-open');
      clearInterval(this.autoTimer);
    }

    syncFromProject(force = false) {
      const ps = this.getProjectState();
      if (!ps || !ps.files || !Object.keys(ps.files).length) {
        if (force) {
          this.graph = JSON.parse(JSON.stringify(SAMPLE_TEMPLATES.gateway_auth));
          this._renderGraph();
          this._setStatus('No open project files — showing sample ISO flowchart');
        }
        return;
      }
      const hash = ps.projectName + '|' + Object.entries(ps.files).map(([k, v]) => k + ':' + String(v || '').length).join(',');
      if (!force && hash === this.lastHash) return;
      this.lastHash = hash;
      const dl = document.getElementById('fc3d-var-datalist');
      if (dl) {
        const vars = discoverProjectVariables(ps.files);
        dl.innerHTML = vars.map((v) => `<option value="${escapeHtml(v)}"></option>`).join('');
      }
      this.graph = parseProjectToFlowchart(ps.projectName, ps.files);
      this._renderGraph();
      this._setStatus(`Live-synced ${this.graph.nodes.length} ISO nodes from "${ps.projectName || 'Project'}"`);
    }

    async _initThree() {
      let THREE;
      try {
        THREE = await import(THREE_LOCAL);
      } catch {
        THREE = await import(THREE_CDN);
      }
      this.THREE = THREE;
      this.threeLoaded = true;
      const stage = document.getElementById('fc3d-stage');

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x070b10);
      this.camera = new THREE.PerspectiveCamera(48, stage.clientWidth / stage.clientHeight, 0.1, 300);
      this.renderer = new THREE.WebGLRenderer({ antialias: true });
      this.renderer.setSize(stage.clientWidth, stage.clientHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      stage.appendChild(this.renderer.domElement);

      this.scene.add(new THREE.AmbientLight(0xdbe8ff, 0.85));
      const dir = new THREE.DirectionalLight(0xffffff, 1.15);
      dir.position.set(8, 22, 12);
      this.scene.add(dir);

      const grid = new THREE.GridHelper(60, 30, 0x1e3545, 0x111c26);
      grid.position.y = -0.6;
      this.scene.add(grid);

      this.graphGroup = new THREE.Group();
      this.scene.add(this.graphGroup);

      // Lightweight orbit/pan/zoom
      this.orbit = { theta: 0, phi: 0.92, radius: 22, targetX: 0, targetZ: 0, dragging: false, px: 0, py: 0 };
      this._resetCamera();

      const dom = this.renderer.domElement;
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();

      dom.addEventListener('pointerdown', (e) => {
        this.orbit.dragging = true;
        this.orbit.px = e.clientX;
        this.orbit.py = e.clientY;
        const rect = dom.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, this.camera);
        const hits = raycaster.intersectObjects(this.nodeMeshes);
        if (hits.length) {
          this.selectedNode = hits[0].object.userData.node;
          this._showInspector(this.selectedNode);
        }
      });
      window.addEventListener('pointermove', (e) => {
        if (!this.orbit.dragging || !this.isOpen) return;
        const dx = e.clientX - this.orbit.px;
        const dy = e.clientY - this.orbit.py;
        this.orbit.px = e.clientX;
        this.orbit.py = e.clientY;
        if (e.buttons === 2 || e.shiftKey) {
          this.orbit.targetX -= dx * 0.03;
          this.orbit.targetZ -= dy * 0.03;
        } else if (!this.view2d) {
          this.orbit.theta -= dx * 0.008;
          this.orbit.phi = Math.max(0.2, Math.min(1.45, this.orbit.phi - dy * 0.008));
        } else {
          this.orbit.targetX -= dx * 0.035;
          this.orbit.targetZ -= dy * 0.035;
        }
      });
      window.addEventListener('pointerup', () => { this.orbit.dragging = false; });
      dom.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.orbit.radius = Math.max(8, Math.min(60, this.orbit.radius + e.deltaY * 0.015));
      }, { passive: false });
      window.addEventListener('resize', () => {
        if (!this.isOpen) return;
        this.camera.aspect = stage.clientWidth / stage.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(stage.clientWidth, stage.clientHeight);
      });

      const tick = () => {
        requestAnimationFrame(tick);
        if (!this.isOpen) return;
        const o = this.orbit;
        if (this.view2d) {
          this.camera.position.set(o.targetX, o.radius, o.targetZ + 0.01);
          this.camera.lookAt(o.targetX, 0, o.targetZ);
        } else {
          this.camera.position.set(
            o.targetX + o.radius * Math.sin(o.phi) * Math.sin(o.theta),
            o.radius * Math.cos(o.phi),
            o.targetZ + o.radius * Math.sin(o.phi) * Math.cos(o.theta)
          );
          this.camera.lookAt(o.targetX, 0, o.targetZ);
        }
        this.renderer.render(this.scene, this.camera);
      };
      tick();
    }

    _resetCamera() {
      if (!this.orbit) return;
      this.orbit.theta = 0;
      this.orbit.phi = this.view2d ? 0.01 : 0.88;
      this.orbit.radius = 22;
      this.orbit.targetX = 0;
      this.orbit.targetZ = 0;
    }

    _makeLabelTexture(text, subtext, accentHex) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 192;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#0f1620';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(String(text || '').slice(0, 26), c.width / 2, 86);
      ctx.fillStyle = accentHex;
      ctx.font = '22px monospace';
      ctx.fillText(String(subtext || '').slice(0, 34), c.width / 2, 138);
      const tex = new this.THREE.CanvasTexture(c);
      tex.colorSpace = this.THREE.SRGBColorSpace;
      return tex;
    }

    _renderGraph() {
      if (!this.threeLoaded) return;
      const THREE = this.THREE;
      while (this.graphGroup.children.length) {
        this.graphGroup.remove(this.graphGroup.children[0]);
      }
      this.nodeMeshes = [];

      // Layered topological layout (rank by BFS depth from root nodes)
      const nodes = this.graph.nodes || [];
      const edges = this.graph.edges || [];
      const depth = new Map();
      const incoming = new Map();
      nodes.forEach((n) => incoming.set(n.id, 0));
      edges.forEach((e) => incoming.set(e.to, (incoming.get(e.to) || 0) + 1));

      const queue = nodes.filter((n) => (incoming.get(n.id) || 0) === 0).map((n) => n.id);
      if (!queue.length && nodes.length) queue.push(nodes[0].id);
      queue.forEach((id) => depth.set(id, 0));

      while (queue.length) {
        const cur = queue.shift();
        const d = depth.get(cur) || 0;
        for (const e of edges) {
          if (e.from === cur && !depth.has(e.to)) {
            depth.set(e.to, d + 1);
            queue.push(e.to);
          }
        }
      }
      nodes.forEach((n, i) => { if (!depth.has(n.id)) depth.set(n.id, Math.floor(i / 3)); });

      const layers = new Map();
      nodes.forEach((n) => {
        const d = depth.get(n.id) || 0;
        if (!layers.has(d)) layers.set(d, []);
        layers.get(d).push(n);
      });

      const positions = new Map();
      const maxLayer = Math.max(0, ...layers.keys());
      layers.forEach((arr, d) => {
        const z = (d - maxLayer / 2) * 4.2;
        arr.forEach((n, idx) => {
          const x = (idx - (arr.length - 1) / 2) * 5.0;
          positions.set(n.id, new THREE.Vector3(x, 0, z));
        });
      });

      // Create ISO 5807 3D shapes
      for (const n of nodes) {
        const meta = SHAPE_META[n.type] || SHAPE_META.process;
        const pos = positions.get(n.id) || new THREE.Vector3();
        let geo;
        if (n.type === 'database') {
          geo = new THREE.CylinderGeometry(1.4, 1.4, 1.1, 24);
        } else if (n.type === 'decision') {
          geo = new THREE.BoxGeometry(2.4, 0.55, 2.4);
        } else if (n.type === 'terminator') {
          geo = new THREE.CapsuleGeometry(0.65, 2.2, 8, 16);
          geo.rotateZ(Math.PI / 2);
        } else {
          geo = new THREE.BoxGeometry(3.4, 0.55, 1.55);
        }

        const mat = new THREE.MeshStandardMaterial({ color: meta.hex, roughness: 0.45, metalness: 0.15, transparent: true, opacity: 0.88 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(pos);
        if (n.type === 'decision') mesh.rotation.y = Math.PI / 4;
        if (n.type === 'io') mesh.scale.set(1.05, 1, 0.95);
        mesh.userData = { node: n };
        this.graphGroup.add(mesh);
        this.nodeMeshes.push(mesh);

        // Floating crisp label plate above each 3D shape
        const labelPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(3.3, 1.24),
          new THREE.MeshBasicMaterial({ map: this._makeLabelTexture(n.label, meta.iso, meta.color), side: THREE.DoubleSide })
        );
        labelPlane.position.set(pos.x, pos.y + 0.95, pos.z);
        labelPlane.rotation.x = -Math.PI / 2.6;
        labelPlane.userData = { node: n };
        this.graphGroup.add(labelPlane);
        this.nodeMeshes.push(labelPlane);
      }

      // Create directed 3D arrows between connected nodes
      for (const e of edges) {
        const p1 = positions.get(e.from);
        const p2 = positions.get(e.to);
        if (!p1 || !p2) continue;
        const dir = new THREE.Vector3().subVectors(p2, p1);
        const len = Math.max(0.5, dir.length() - 1.6);
        dir.normalize();
        const origin = p1.clone().addScaledVector(dir, 0.8);
        const arrow = new THREE.ArrowHelper(dir, origin, len, 0x48da9b, 0.55, 0.35);
        this.graphGroup.add(arrow);
      }
    }

    _showInspector(node) {
      const box = document.getElementById('fc3d-inspector');
      if (!box || !node) return;
      const meta = SHAPE_META[node.type] || SHAPE_META.process;
      box.innerHTML = `
        <div style="margin-bottom:6px;"><strong style="color:#fff;">${escapeHtml(node.label)}</strong></div>
        <div style="margin-bottom:6px;"><span class="fc3d-pill" style="color:${meta.color};border-color:${meta.color};">${escapeHtml(meta.iso)}</span></div>
        <div style="color:#b8c5d2;margin-bottom:8px;">${escapeHtml(node.detail || 'No additional notes.')}</div>
        ${node.file ? `<div style="font-family:monospace;color:#48DA9B;font-size:11px;margin-bottom:8px;">Source: ${escapeHtml(node.file)}</div><button type="button" id="fc3d-jump-source" class="fc3d-btn primary" style="width:100%;">Jump to Source in Monaco &rarr;</button>` : ''}
      `;
      const jumpBtn = document.getElementById('fc3d-jump-source');
      if (jumpBtn && this.onNodeSelect) {
        jumpBtn.onclick = () => this.onNodeSelect(node);
      }
    }
  }

  window.VisIdeFlowchartPanel = VisIdeFlowchartPanel;
})();
