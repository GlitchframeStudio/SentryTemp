<div align="center">

<img src="screenshots/14_AppIcon.png" alt="SentryTemp Logo" width="104" />

# SentryTemp

### Open-Source Cybersecurity Telemetry, Threat Intelligence & DLP Platform

**Unified Web App · Native Desktop App (Tauri) · Node.js API · Docker**

[![Version](https://img.shields.io/badge/Version-v1.0.0-10b981?style=for-the-badge)](https://github.com/GlitchframeStudio/SentryTemp/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Web%20%7C%20Windows%20%7C%20macOS%20%7C%20Linux-06b6d4?style=for-the-badge)](#architecture)
[![GitHub Sponsors](https://img.shields.io/badge/Sponsor-GitHub%20Sponsors-ea4aaa?style=for-the-badge&logo=githubsponsors)](https://github.com/sponsors/GlitchframeStudio)
[![Ko-fi](https://img.shields.io/badge/Support-Ko--fi-ff5e5b?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/glitchframestudio)

[Features](#key-features) • [Visuals](#visual-showcase) • [Screenshots](#screenshots) • [Quick Start](#quick-start) • [Desktop App](#desktop-app-tauri) • [Support](#support-the-project) • [Contact](#updates-free-tools--contact)

<br />

<img src="Promo%20art/Mock%20(2).jpg" alt="SentryTemp Cross-Platform Command Center" width="100%" />

</div>

---

## Overview

**SentryTemp** is an open-source cybersecurity monitoring, network diagnostics, and data loss prevention (DLP) application built with **React 18**, **TypeScript**, **Node.js / Express**, **SQLite**, and **Tauri** (for native desktop packaging).

It runs either as a **browser-based web app** (local Node.js or Docker Compose) or as a **standalone native desktop app** (Tauri shell bundling the React UI with a compiled Node.js backend sidecar).

### What SentryTemp Actually Does

- **Real-Time System & Host Telemetry:** Polls CPU load, memory usage, disk utilization, and latency via WebSockets (`socket.io`) and REST endpoints, displaying live metrics and historical trends on the dashboard.
- **Threat Monitoring & Incident Tracking:** Tracks active security events by severity (`Low`, `Medium`, `High`, `Critical`), attack vector, source IP, and status, with filtering and status updates.
- **Network Topology & Device Monitoring:** Lists connected network devices, IP addresses, bandwidth usage, firewall rules, and risk levels, with an interactive topology view.
- **Data Loss Prevention (DLP) & Breaches:** Manages DLP policies, tracks policy violations, monitors sensitive data transfers, and logs data breach incidents.
- **Asset Management:** Tracks hardware/software assets, health scores, classifications, and maintenance records.
- **Security Audit Logs:** Centralizes searchable authentication, admin, and system audit logs with export support.
- **AI Security Triage:** Analyzes security events and predictions in a dedicated AI Integration view (configurable via `.env`).
- **Authentication & Role-Based Access:** JWT + HttpOnly cookie authentication (`bcrypt` password hashing, refresh tokens, rate limiting, Helmet security headers, and multi-environment support).
- **Database:** **SQLite**, created automatically on first start (set `DB_FILE` to choose where; set `SEED_DEMO_DATA=true` for demo data).

---

## Visual Showcase

<table>
  <tr>
    <td align="center" width="33.3%">
      <img src="Promo%20art/promo%201.png" alt="SentryTemp Editorial Poster" />
    </td>
    <td align="center" width="33.3%">
      <img src="Promo%20art/Mock%20(1).jpg" alt="SentryTemp Multi-Device Suite" />
    </td>
    <td align="center" width="33.3%">
      <img src="Promo%20art/Mock%20(3).png" alt="SentryTemp Mobile & Matrix" />
    </td>
  </tr>
</table>

---

## Key Features

| Module | Capabilities |
| :--- | :--- |
| **Security Command Center** | High-contrast dark tactical UI with real-time KPIs, severity gauges, and live telemetry feeds |
| **Threat Monitor & Triage** | Real-time threat detection, behavioral anomaly scoring, and incident containment workflows |
| **Network Intelligence** | Interactive node topology, ingress/egress traffic monitoring, and connected device tracking |
| **Data Protection (DLP)** | Sensitive data transfer tracking, policy enforcement, and compliance audit logs |
| **AI Diagnostics Engine** | AI-assisted log correlation, root-cause summaries, and automated triage recommendations |
| **Asset & Environment Control** | Multi-environment switching, RBAC user governance, and hardware/software asset inventory |
| **Built-In Support & Updates** | In-app **Support** panel for project backing and release / free-tool notifications |

---

## Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="screenshots/01_Dashboard.png" alt="Security Command Dashboard" />
      <br /><sub><b>01. Security Command Dashboard</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="screenshots/02_ThreatMonitor.png" alt="Real-Time Threat Monitor" />
      <br /><sub><b>02. Real-Time Threat Monitor</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="screenshots/03_DataProtection.png" alt="Data Loss Prevention" />
      <br /><sub><b>03. Data Protection &amp; DLP</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="screenshots/04_NetworkMonitor.png" alt="Network Topology & Traffic" />
      <br /><sub><b>04. Network Topology &amp; Traffic</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="screenshots/05_AssetManager.png" alt="Asset Inventory Manager" />
      <br /><sub><b>05. Asset Inventory Manager</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="screenshots/06_SecurityLogs.png" alt="Security Audit Logs" />
      <br /><sub><b>06. Security Audit Logs</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="screenshots/07_Environments.png" alt="Multi-Environment Switcher" />
      <br /><sub><b>07. Multi-Environment Management</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="screenshots/08_AIEngine.png" alt="AI Security Engine" />
      <br /><sub><b>08. AI Security Triage Engine</b></sub>
    </td>
  </tr>
</table>

<details>
<summary><b>More Views &amp; Admin Panels</b></summary>
<br />
<table>
  <tr>
    <td align="center" width="50%">
      <img src="screenshots/09_Notifications.png" alt="Notifications Center" />
      <br /><sub><b>09. Notifications Center</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="screenshots/11_ProfileSettings.png" alt="Profile &amp; Security Settings" />
      <br /><sub><b>10. Profile &amp; Security Settings</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="screenshots/10_SetupWizard.png" alt="Welcome &amp; Launch Screen" />
      <br /><sub><b>11. Welcome &amp; Launch Screen</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="screenshots/13_AdminPanel.png" alt="Admin Governance Panel" />
      <br /><sub><b>12. Admin Governance Panel</b></sub>
    </td>
  </tr>
</table>
</details>

---

## Architecture

Both the **Browser Web App** and **Desktop App** share one unified codebase:

```text
SentryTemp/
├── .github/                  # GitHub Actions (Web + Desktop releases) & Funding
├── frontend/                 # React + Vite + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── components/       # UI primitives, charts & SupportUpdatesModal
│   │   ├── features/         # AI integration, notifications & settings
│   │   ├── layouts/          # App shell, header & responsive sidebar
│   │   └── pages/            # 16+ operational security views
│   └── src-tauri/            # Native Desktop App (Tauri + Rust + sidecar)
├── backend/                  # Node.js + Express + TypeScript REST API
│   ├── db/                   # SQLite schema & optional demo seed
│   └── src/                  # Controllers, services, auth & SQLite
├── docs/                     # Technical documentation
├── Promo art/                # Brand & product showcase artwork
├── screenshots/              # Full application screenshots
├── docker-compose.yml        # One-command containerized stack
└── package.json              # Unified workspace scripts
```

---

## Quick Start

### Prerequisites
- **Node.js 18+** & **npm 9+**
- Nothing else: SQLite is built in and needs no setup
- **Docker & Docker Compose** (optional)
- **Rust / Cargo** (optional, only needed to compile native desktop installers locally)

### 1. Run Locally (Web + API)

```bash
# 1. Install all dependencies (root, frontend, backend)
npm run install:all

# 2. (Optional) copy the config template, every setting has a default
cp backend/.env.example backend/.env

# 3. Start frontend and backend
npm start
```

- **Frontend:** `http://localhost:3001`
- **Backend API:** `http://localhost:5003`

The database is created on first start. Open the frontend and the welcome screen asks you to **create your admin account**. There is no default password. Want demo data to look around? Start once with `SEED_DEMO_DATA=true` (demo accounts cannot sign in).

### 2. Run with Docker

```bash
docker compose up --build -d
```

- **Web UI:** `http://localhost:3000`
- **API:** `http://localhost:5003`
- Data lives in the `sentrytemp_data` volume. Configuration is read from `.env` (see `.env.example`).

### Security notes

- The **first account created on a fresh install becomes the admin**. Do not expose a brand-new instance to the internet before you have created it.
- Further self-registration is off by default (`ENABLE_USER_REGISTRATION=false`); new accounts are always plain users, admins create the rest.
- Set your own `JWT_SECRET` (32+ characters) for production. If unset, a random one is generated once and stored beside the database.
- The API docs at `/api/docs` are off in production unless `ENABLE_API_DOCS=true`.
- Run behind HTTPS (a reverse proxy is fine). Login cookies are marked `Secure` in production.

### Privacy

SentryTemp does not phone home. The only outbound request the app makes on its own is the **optional** update sign-up: if you type an email on the welcome screen or in the Support dialog, that address is sent to `glitchframe.studio` (change or disable it with `VITE_UPDATES_WEBHOOK_URL`). The AI assistant only contacts the provider you configure.

### Desktop App (Tauri)

Pre-built installers for **Windows** (`.exe` / `.msi`), **macOS** (`.dmg` / `.app.tar.gz`), and **Linux** (`.deb` / `.AppImage` / `.rpm`), along with the **Browser Web Stack** zip, are attached automatically under [**Releases**](https://github.com/GlitchframeStudio/SentryTemp/releases).

To build from source locally:

```bash
cd frontend
npm install
npx tauri dev     # Run desktop app in development
npx tauri build   # Build native installer
```

---

## Support the Project

SentryTemp is **free and open-source**. If it helps your team, homelab, or workflow, consider backing future releases and open-source tools:

<p align="left">
  <a href="https://github.com/sponsors/GlitchframeStudio">
    <img src="https://img.shields.io/badge/Sponsor%20on-GitHub%20Sponsors-ea4aaa?style=for-the-badge&logo=githubsponsors" alt="Sponsor on GitHub" />
  </a>
  <a href="https://ko-fi.com/glitchframestudio">
    <img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Ko--fi-ff5e5b?style=for-the-badge&logo=ko-fi&logoColor=white" alt="Support on Ko-fi" />
  </a>
</p>

- **GitHub Sponsors:** [github.com/sponsors/GlitchframeStudio](https://github.com/sponsors/GlitchframeStudio)
- **Ko-fi:** [ko-fi.com/glitchframestudio](https://ko-fi.com/glitchframestudio)
- **Star this repo** to help others discover SentryTemp!

---

## Updates, Free Tools & Contact

- **Email:** [app@glitchframe.studio](mailto:app@glitchframe.studio)
- **Product Page:** [glitchframe.studio/work/sentry-temp](https://glitchframe.studio/work/sentry-temp)
- **Studio Website:** [glitchframe.studio](https://glitchframe.studio)
- **Get Updates Inside the App:** Enter your email on the welcome screen or click **Support** in the top header bar to receive SentryTemp updates and early access to upcoming free open-source tools.

---

## Contributing & Security

- Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).
- Found a security issue? Report it privately via [SECURITY.md](SECURITY.md) or email [app@glitchframe.studio](mailto:app@glitchframe.studio).

## License

Licensed under the **MIT License**, free for personal and commercial use. See [LICENSE](LICENSE) for full details.

<div align="center">
  <sub>Built by <a href="https://glitchframe.studio">Glitchframe Studio</a>, Switzerland</sub>
</div>
