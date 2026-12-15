<p align="center">
  <img src="client/public/og-banner.png" alt="CyberShield X Banner" width="100%" style="border-radius: 12px; border: 1px solid rgba(0, 191, 255, 0.3); box-shadow: 0 0 35px rgba(0, 191, 255, 0.25);" />
</p>

<h1 align="center" style="font-family: 'Orbitron', sans-serif; font-size: 2.8rem; font-weight: 900; letter-spacing: 2px;">
  CYBERSHIELD X 🛡️
</h1>

<p align="center">
  <b>Next-Generation Autonomous Threat Intelligence, Interactive CyberSOC Workstation & Multi-Cloud Security Ecosystem</b>
</p>

<p align="center">
  <a href="https://www.cybershieldx.in"><img src="https://img.shields.io/badge/Platform-v64.4.0%20Production-00ff88?style=for-the-badge&logo=cloudflare&logoColor=black" alt="Production Version" /></a>
  <a href="https://cybershield-x.onrender.com/health"><img src="https://img.shields.io/badge/Backend%20API-HTTP%20200%20OK-00ff88?style=for-the-badge&logo=render&logoColor=white" alt="Render API" /></a>
  <a href="https://www.cybershieldx.in/dashboard"><img src="https://img.shields.io/badge/Security%20Catalog-148%20Tools%20%7C%2025%20Domains-b400ff?style=for-the-badge" alt="Security Catalog" /></a>
  <a href="https://www.cybershieldx.in/terminal"><img src="https://img.shields.io/badge/CyberSOC%20Terminal-Host%20Native%20Online-00bfff?style=for-the-badge&logo=gnubash&logoColor=white" alt="Terminal" /></a>
  <br/>
  <a href="https://www.cybershieldx.in"><img src="https://img.shields.io/badge/CyberBot%20AI-Multi--Cloud%20%2B%20Ollama%20Backup-cyan?style=for-the-badge&logo=google&logoColor=white" alt="CyberBot AI" /></a>
  <a href="#testing"><img src="https://img.shields.io/badge/Security-Zero--Trust%20Verified-00ff88?style=for-the-badge&logo=shield&logoColor=white" alt="Zero-Trust Verified" /></a>
  <a href="https://search.google.com/search-console"><img src="https://img.shields.io/badge/Google%20Search%20Console-Verified-4285F4?style=for-the-badge&logo=google" alt="Google Search Console Verified" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge" alt="License" /></a>
</p>

<p align="center">
  <a href="https://www.cybershieldx.in"><strong>🌐 Live Platform</strong></a> ·
  <a href="https://www.cybershieldx.in/terminal"><strong>💻 CyberSOC Terminal</strong></a> ·
  <a href="https://www.cybershieldx.in/team"><strong>👥 Core Team</strong></a> ·
  <a href="https://cybershield-x.onrender.com/health"><strong>⚡ Health Telemetry</strong></a> ·
  <a href="#architecture"><strong>📐 Architecture</strong></a> ·
  <a href="#tools-registry"><strong>🧰 Tools Registry</strong></a> ·
  <a href="#quickstart"><strong>🚀 Quickstart</strong></a> ·
  <a href="#contact"><strong>📬 Contact</strong></a>
</p>

---

## ⚡ Executive Summary

**CyberShield X** is an enterprise cybersecurity platform and threat intelligence website engineered for Security Operations Centers (SOC), Red/Blue Teams, DevSecOps professionals, and security researchers.

Modern security workflows suffer from severe tool fragmentation: analysts are forced to juggle dozens of separate websites, CLI utilities, cloud consoles, and threat advisories. CyberShield X solves this by aggregating **148 security tools across 25 specialized domains** (**97 Free & Working** [`81` Free Web Portals + `16` Native Free], **46 Tool Repositories**, **5 Pro & Account**), an interactive **subprocess-sandboxed CyberSOC Terminal**, real-time **CISA Known Exploited Vulnerabilities (KEV) live streaming**, a resilient **multi-cloud + local Ollama AI Security Copilot**, and a **multi-cloud event normalization fabric** into a unified, zero-trust cyber command center.

> [!IMPORTANT]
> **Production Status (Certified 2026)**: CyberShield X `v64.4.0` is active at **[cybershieldx.in](https://www.cybershieldx.in)**. All tool workspaces enforce sign-in authentication (`/login`), while informational, legal, and security posture routes use a standalone public shell (`PublicPageShell`) with clean readable typography. Backed by verified **RFC 9116 security.txt** and **Cloudflare Full Strict TLS 1.3** protection.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CYBERSHIELD X AT A GLANCE                       │
├────────────────────────────────────────────────────────────────────────┤
│  • 148 Verified Security Tools across 25 Specialized Domains           │
│  • 97 Free & Working (81 Free Web Portals + 16 Native Free AI/Codecs)  │
│  • Dedicated 25th Domain: External AI Security Scanners (6 AI Tools)   │
│  • Real-Time CISA KEV Live Exploit Stream with 15-Min Cache Proxy      │
│  • Subprocess-Sandboxed Interactive CyberSOC Terminal (/terminal)      │
│  • 7 Automated Multi-Vector Offensive & Defensive SOC Playbooks        │
│  • Multi-Cloud AI Copilot (Gemini -> Groq -> OpenRouter -> Ollama)     │
│  • ChatGPT-Style Reply Start-Scroll, ↓ Jump Arrow & Clickable Tools    │
│  • Normalized Multi-Cloud Ingestion (AWS CloudTrail, GCP, Azure Logs)  │
│  • Enterprise ITSM & SOAR Dispatch (Jira, ServiceNow, PagerDuty)       │
│  • WebAuthn FIDO2 Biometric Passkeys (User & Admin Zero-Trust)       │
│  • RFC 6238 TOTP Google Authenticator + CyberPass Cryptographic Passkey│
│  • Active IP Firewall, Origin CSRF Shield, Rate Limit & Maintenance   │
│  • Full RFC 9116 security.txt, humans.txt & Google Console Verified    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 📡 Live Production Status & Topology

| Infrastructure Tier | Provider / Technology | Target / Endpoint | Production Status |
| :--- | :--- | :--- | :---: |
| **Global Edge Presentation** | Cloudflare Pages CDN | [`https://www.cybershieldx.in`](https://www.cybershieldx.in) | `HTTP/2 200 OK` 🟢 |
| **Global Backup Edge** | Cloudflare Pages Direct | [`https://cybershield-x.pages.dev`](https://cybershield-x.pages.dev) | `HTTP/2 200 OK` 🟢 |
| **Backend API Gateway** | Render Web Service | [`https://cybershield-x.onrender.com`](https://cybershield-x.onrender.com) | `HTTP 200 OK` 🟢 |
| **Health Telemetry** | Express Health Probe | [`/health`](https://cybershield-x.onrender.com/health) | `CONNECTED` 🟢 |
| **Database Cluster** | MongoDB Atlas | Multi-Region Replica Set (Mongoose 8) | `ACTIVE` 🟢 |
| **CISA KEV Threat Feed** | CISA Exploit Catalog API | `GET /api/threat-feed` (15-min cache) | `LIVE FEED` 🟢 |
| **CyberSOC Terminal** | Node.js Subprocess Sandbox | [`/terminal`](https://www.cybershieldx.in/terminal) (`shell: false`) | `ONLINE` 🟢 |
| **AI Security Copilot** | Gemini 2.5 + Groq + OpenRouter + Ollama | `POST /api/chatbot/chat` | `MULTI-LLM BACKUP` 🟢 |
| **Google Search Console** | Googlebot Discovery | Meta tag verification + XML Sitemap | `VERIFIED` 🟢 |
| **Bing Webmaster Tools** | Microsoft Bingbot Discovery | `msvalidate.01` + `BingSiteAuth.xml` | `VERIFIED` 🟢 |
| **IndexNow Protocol** | Instant Multi-Engine Indexing | `d688ff842c7f4e9185a5601ee07a0494.txt` | `ACTIVE` 🟢 |
| **Vulnerability Disclosure** | RFC 9116 Standard | [`/.well-known/security.txt`](https://www.cybershieldx.in/.well-known/security.txt) | `COMPLIANT` 🟢 |

---

## 🌟 Core Platform Pillars & Phase 100 (`v64.4.0`) Innovations

### 0. 🧾 Standalone Public Legal/Support Architecture, Tool Shell & 3D UI (`v64.4.0`)
* **Zero Legacy Sidebar Leakage (`App.jsx`, `PublicPageShell.jsx`, `ToolPageLayout.jsx`)**: Decoupled `/terms`, `/privacy`, `/cookie-policy`, `/acceptable-use`, `/security-info`, `/contact`, `/shared-scan/:id`, and `/toolkit/:toolId` from the legacy `Layout.jsx` sidebar/topbar/footer shell so signed-in operators get a clean top navigation bar (`Home`, `Security`, `Team`, `Contact`, `Open Dashboard`) and direct tool execution workspace.
* **Normal-Website Readable Typography (`LegalDocumentView.jsx`, `ContactPage.jsx`, `SecurityPosturePage.jsx`)**: Replaced collapsed bold/uppercase accordion boxes on legal, policy, info, and support pages with crisp, standard `font-sans` typography, visible open sections, table-of-contents navigation, and clean support contact flows.
* **3D Core Team Operatives (`/team`) & In-Place 3D Cards (`Tilt3DCard.jsx`)**: Full-body volumetric 3D-lit vector operatives (`CyberOperative3D.jsx`) — Founder **Anil Kumar** stands heroically left beside his dossier card (`resting-on-card`), while all **5 Core Specialists** stand cleanly above tilted 3D details pedestals (`standing`), paired with GPU-composited `Tilt3DCard` effects across Home and Dashboard cards.

### 1. 🧰 148 Security Tools across 25 Domains
An exhaustive, categorized directory of verified cybersecurity utilities with a transparent **3-Tab Free-First Architecture** (`Free & Working (97)`, `Tool Repositories (46)`, `Pro & Account (5)`):
* **Free & Working (`97` Tools — `81` Free Web Portals + `16` Native Free Workbenches)**: Zero-cost browser scanners & native AI/crypto utilities including **External AI Security Scanners** (`Lakera Gandalf`, `Promptfoo`, `Huntr`, `Enoki AI Guard`, `ZeroThreat AI`, `Protect AI`), `Mozilla HTTP Observatory`, `Hybrid Analysis`, `MITRE ATT&CK Navigator`, `Exploit-DB`, `GTFOBins`, `CrackStation`, `Regex101 Security`, `Shodan`, `SSL Labs`, `PacketTotal`, `CloudShark`, `FIRST EPSS`, `CISA KEV`, `URLScan`, `AlienVault OTX`, `TruffleHog`, and `GitGuardian`.
* **Tool Repositories (`46` Open-Source CLI Tools)**: Curated GitHub repositories and local/CLI engines for advanced practitioners.
* **Pro & Account (`5` Commercial / Account-Gated Tools)**: Transparent external links to enterprise platforms where sign-in or paid accounts may be required.

### 2. 💻 Sandboxed Interactive CyberSOC Terminal (`/terminal`)
A standalone, high-octane command-line workstation embedded directly in the browser:
* **Native + Cloud Node Engine Fallback (`NodeNativeFallbackEngine.js`, `HostEnvironmentService.js`)**: All **7 core commands** (`nmap`, `dig`, `curl`, `whois`, `openssl`, `ping`, `traceroute`) stay online even on cloud containers without native binaries via pure-Node TCP port scanning, RDAP/port-43 WHOIS, TCP RTT probing, and TLS handshake inspection.
* **110+ Security CLI & CMD/macOS/Linux Workstation Commands (`terminalWorkstationCommands.js`)**: Supports safe cross-platform shell utilities (`ls`, `pwd`, `cd`, `mkdir`, `touch`, `ipconfig`, `systeminfo`, `sw_vers`, pipes `|`, `>`, `>>`, `brew`/`apt`/`pip` safe checks) plus 110+ API-powered security CLI tools (`subfinder`, `nikto`, `nuclei`, `trivy`, `geoip`, `subnet`, `cve`, `kev`, `robots-audit`, `ai-*`, `prompt-guard`) while strictly sandboxing `shell: false` (`bash`, `rm`, `sudo`, `sqlmap` blocked).
* **10-Second Watchdog & 7 Pre-Built SOC Playbooks**: Automated timeout kill-switch and one-click offensive/defensive workflows.

### 3. 🤖 Multi-Cloud + Local Ollama AI Copilot (ChatGPT-Style UX)
* **Primary + Multi-Tier Cascade**: Runs on **Google Gemini 2.5 Flash**, cascades across multiple **Groq Cloud** models (`llama-3.3-70b-versatile`, `qwen-qwq-32b`, `llama-3.1-8b-instant`), supports optional **OpenRouter** free models, and automatically falls back to any running **Local Ollama LLM** (`127.0.0.1:11434`, e.g., `qwen2.5:3b`, `llama3.2:3b`, `qwen3:4b-q4_K_M`) in local/self-hosted deployments.
* **ChatGPT-Grade Reading & Action UX**: Automatically scrolls to the **start** of each new AI answer (`block: 'start'`), displays a floating **Scroll-to-Bottom (`↓`)** jump button when reading long responses, and renders recommended **Tools as clickable pills** (`/?tool=<id>`) that immediately close the popup and launch that tool on Home.
* **Zero Leakage Security**: API keys, internal routes, and database models are permanently stripped from client responses.

### 4. 🎨 Compact Cyber Workspace & Clean Vector Design
* **Compact 100%-Zoom Tool Grid (`DashboardPage.jsx`)**: High-density 4-column / 5-column (`2xl`) responsive tool cards with redesigned SVG archetypes (`AnimatedToolAvatar.jsx`), clean custom dropdown arrows, and single-accent cyan focus rings.
* **Unified Sign-In & Admin Portal (`/login`, `/signup`)**: Integrated **Sign In** (with **Continue with Google OIDC**), **CyberPass™**, and **Admin Panel** tabs inside `/login` (`/nexus-admin` redirects to `/login?tab=admin`, while `/nexus-admin/dashboard` requires Admin RBAC), framed by square-free glowing shield branding.

### 5. 🔐 Zero-Trust Multi-Tier Authentication
* **Universal 3-Way Login + Google Sign-In**: Seamless authentication via **Username**, **Email**, **Phone Number**, or **Google OAuth (`POST /api/auth/google`)** verified via `google-auth-library`.
* **Google Authenticator TOTP (RFC 6238) & CyberPass™**: Rolling 6-digit codes and HMAC-SHA256 passkey clearance; Founder setup/badge APIs (`/api/auth/founder-totp-setup`, `/api/auth/founder-cyberpass-badge`) strictly require `authenticate + requireAdmin`, with fail-closed `ADMIN_PASSKEY_SECRET` handling in production.
* **Dual-Token JWT**: 15-minute cryptographically signed access tokens + 7-day refresh tokens delivered in `httpOnly` Secure cookies with server-side session revocation.

### 6. ☁️ Multi-Cloud Telemetry & SOAR Dispatch (Phases 80–81)
* **Cloud Telemetry Normalization**: Normalized log ingestion pipeline supporting **AWS CloudTrail**, **Google Cloud Audit**, and **Azure Activity Logs**.
* **Automated SOAR Routing**: Outbound webhook dispatcher with HMAC signatures connecting to **Jira**, **ServiceNow**, **PagerDuty**, **Slack**, and **Microsoft Teams**.

---

<a id="architecture"></a><a id="system-architecture"></a>
## 📐 System Architecture

CyberShield X follows a decoupled client-server architecture with strict separation of concerns, the Repository Pattern, and defense-in-depth isolation:

```
┌────────────────────────────────────────────────────────────────────────┐
│                      Global Edge Tier (Cloudflare)                     │
│        https://www.cybershieldx.in • https://cybershield-x.pages.dev   │
│                 Full Strict TLS 1.3 • Global Anycast Edge              │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTPS / WSS
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    Frontend Tier (React 18 SPA)                        │
│  • HomePage: CISA KEV Live Marquee, Matrix Rain, Living Brand Lockup   │
│  • Dashboard: 148 Tool Cards (Free & Working / Repositories / Pro)      │
│  • CyberSOC Terminal: Subprocess-Sandboxed Console (/terminal)         │
│  • CyberBot Copilot: Multi-Cloud + Auto-Ollama Local LLM + Click Links │
│  • Mobile & PWA: Capacitor iOS/Android + Offline Service Worker        │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ REST API over TLS / Socket.IO
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│             Backend API Tier (Node.js Express on Render)               │
│  • Security Perimeter: Helmet, Strict CORS, SSRF DNS-Pinning, CSP      │
│  • Modular Controllers: auth, threatFeed, terminal, chatbot, audit     │
│  • Terminal Sandbox: child_process.spawn(shell: false) + 10s Watchdog  │
│  • In-Memory Keep-Alive: 9-minute automated health heartbeat           │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ TLS 1.3 Mongoose ODM
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   Data & External Intelligence Tier                    │
│  • MongoDB Atlas: Multi-Tenant Schemas, AES-256 Encrypted Fields       │
│  • CISA KEV Catalog: Automated Exploit Feed with 15-Minute Cache Proxy │
│  • Gemini, Groq, OpenRouter & Local Ollama: Multi-Model Redundancy     │
│  • Enterprise ITSM: Jira, ServiceNow, PagerDuty, Slack, Teams Webhooks │
└────────────────────────────────────────────────────────────────────────┘
```

---

<a id="tools-registry"></a><a id="tools"></a>
## 🧰 148 Security Tools across 25 Domains

> [!NOTE]
> The full interactive directory (**97 Free & Working**, **46 Tool Repositories**, **5 Pro & Account**) is browsable at [cybershieldx.in/dashboard](https://www.cybershieldx.in/dashboard).

| # | Operational Security Domain | Tools | Featured Tools & Reference Platforms |
| :---: | :--- | :---: | :--- |
| **01** | **Reconnaissance & OSINT** | 9 | DNS Enumeration, WHOIS Engine, Subfinder, Shodan Search, theHarvester, Sherlock, Amass, crt.sh |
| **02** | **DNS & Network Intelligence** | 12 | DNS Propagation, Reverse DNS, MX Lookup, Traceroute, ASN, PacketTotal, CloudShark, BGPView |
| **03** | **Web Security & DAST** | 9 | Port Scanner, HTTP Header Auditor, SSL/TLS Handshake, **Mozilla HTTP Observatory**, Nikto, OWASP ZAP |
| **04** | **Vulnerability Assessment** | 14 | CVE Inspector, **Exploit-DB**, **GTFOBins**, **CISA KEV**, **FIRST EPSS**, Nuclei, Trivy, SQLmap |
| **05** | **Threat Intelligence** | 9 | URL Threat Intel, **MITRE ATT&CK Navigator**, AlienVault OTX, abuse.ch MalwareBazaar, urlscan.io |
| **06** | **Search Engine & OSINT Dorking** | 4 | Google Dorking Engine, Public Leak Database, Metadata Inspector, Email Breach Explorer |
| **07** | **Cloud Security & Posture** | 4 | Prowler AWS CIS Benchmark, Scout Suite Multi-Cloud, S3 Bucket Finder, Cloud IAM Linter |
| **08** | **API Security & Cryptography** | 4 | Postman Security Auditor, JWT Entropy Auditor, API Endpoint Fuzzer, Swagger Spec Linter |
| **09** | **Authentication & Identity** | 4 | Hydra Protocol Auditor, LDAP Policy Auditor, SAML Security Decoder, OAuth 2.0 Validator |
| **10** | **Mobile AppSec (iOS & Android)** | 4 | MobSF Android Manifest, iOS IPA Binary Validator, APK Secrets Extractor, Androguard |
| **11** | **Container & Kubernetes** | 4 | Kube-Bench CIS, Kubesec Pod Linter, Docker CIS Benchmark, Falco Runtime Syscall Inspector |
| **12** | **DevSecOps / Supply Chain** | 7 | Semgrep SAST, Gitleaks, Dependency-Track SBOM, Snyk, GitGuardian, TruffleHog, OSV DB |
| **13** | **Malware Analysis & Reversing** | 6 | **Hybrid Analysis**, YARA Pattern Matcher, PE Header Analyzer, Cuckoo Sandbox, PDF Inspector |
| **14** | **Digital Forensics & Incident Response** | 6 | Autopsy Forensics, Volatility Memory Analysis, Sleuth Kit, Plaso, ExifTool, Aperi'Solve |
| **15** | **Binary Analysis & Firmware** | 4 | Ghidra Headless Decompiler, Radare2 Shellcode Inspector, Binwalk Firmware, Capstone |
| **16** | **Wireless Security** | 4 | Aircrack-ng Suite, Kismet Wireless Survey, Wifite Audit Interface, BLE Scanner |
| **17** | **Email Security & Anti-Spoofing** | 3 | DMARC/SPF/DKIM Validator, MX Blacklist Auditor, Email Hop Analyzer |
| **18** | **Social Engineering Defense** | 4 | GoPhish Simulator, Domain Typosquatting Analyzer, Evilginx Guard, Behavioral Profiler |
| **19** | **AI & LLM Security (Native)** | 8 | Prompt Injection Guard, AI Code Auditor, AI Phishing Detector, AI CVE Translator, LLM Red-Team |
| **20** | **Privacy & Data Protection** | 3 | GDPR Cookie Auditor, Sensitive PII Scanner, Compliance Roadmap Planner |
| **21** | **Incident Management & SOC** | 4 | TheHive Incident Manager, MISP Threat Publisher, SOC Playbook Orchestrator |
| **22** | **Security Monitoring & SIEM** | 4 | Wazuh SIEM Connector, Zeek Transaction Parser, Suricata NIDS Rule Tester, Sigma Rules |
| **23** | **Compliance & Governance** | 3 | SOC 2 Posture Evaluator, HIPAA ePHI Auditor, PCI-DSS Assessment Assistant |
| **24** | **Utilities & Cryptographic Codecs** | 9 | JWT Inspector, Base64 Codec, **CrackStation Hash Lookup**, **Regex101 Security**, pHash, CIDR |
| **25** | **External AI Security Scanners** | 6 | **Lakera Gandalf**, **Promptfoo Red-Team**, **Huntr AI Bounty**, **Enoki AI Guard**, **ZeroThreat AI**, **Protect AI** |

---

<a id="team"></a><a id="core-team"></a>
## 👥 Core Team & Leadership

CyberShield X is architected and actively maintained by a dedicated team of cybersecurity analysts, AI researchers, and systems engineers:

<p align="center">
  <a href="https://www.cybershieldx.in/team">
    <img src="https://img.shields.io/badge/Explore%20Full%20Team%20Roster-Visit%20Team%20Hub%20%E2%86%97-00bfff?style=for-the-badge&logo=shield" alt="Core Team Portal" />
  </a>
</p>

| Team Member | Official Role | Clearance | Operational Focus | Status |
| :--- | :--- | :---: | :--- | :---: |
| **Anil Kumar** | **Founder & Cybersecurity Analyst** | `FOUNDER & LEAD` | **Platform Architecture, Threat Intelligence & Core Engineering** | `ONLINE` 🟢 |
| **Suryansh** | Data Analyst | `CORE SPECIALIST` | Threat Data Pipelines & Telemetry Normalization | `ONLINE` 🟢 |
| **Aryan Patel** | AI & Machine Learning | `CORE SPECIALIST` | Multi-Model Copilot, LLM Security & Adversarial Testing | `ONLINE` 🟢 |
| **Pranav** | Data Analyst | `CORE SPECIALIST` | Security Metrics, Reporting Dashboards & Data Analytics | `ONLINE` 🟢 |
| **Ankita** | Network Analyst | `CORE SPECIALIST` | Network Security, Packet Telemetry & Perimeter Defense | `ONLINE` 🟢 |
| **Sushant** | Data Analyst | `CORE SPECIALIST` | Cloud Telemetry (AWS/GCP/Azure) & Threat Correlation | `ONLINE` 🟢 |

* **Founder & Lead Architect**: **Anil Kumar**
* **Official Team Hub**: [https://www.cybershieldx.in/team](https://www.cybershieldx.in/team)
* **Direct Communications**: [official.cybershieldx@gmail.com](mailto:official.cybershieldx@gmail.com)

---

## 🔒 Defense-in-Depth Security Blueprint

| Layer | Security Control | Technical Implementation |
| :--- | :--- | :--- |
| **Edge & Transport** | Full Strict TLS 1.3 | Cloudflare Edge with HSTS (`max-age=31536000; includeSubDomains; preload`) and DNSSEC. |
| **Security Headers** | Comprehensive `_headers` | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, `COOP: same-origin`, `CORP: same-site`. |
| **Content Security** | Hardened CSP | `default-src 'self'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, strictly allowlisted API endpoints. |
| **Vulnerability Policy**| RFC 9116 Compliant | Published at `https://www.cybershieldx.in/.well-known/security.txt` with PGP key and disclosure terms. |
| **Developer Credits** | RFC `humans.txt` | Standard credits file at `/.well-known/humans.txt` linked in `<head>`. |
| **CORS Isolation** | Origin Gating | Strictly matches `https://www.cybershieldx.in` and `https://*.pages.dev`. Rejects unauthorized cross-origin requests. |
| **Subprocess Sandbox** | Native Spawn Isolation | `child_process.spawn(cmd, args, { shell: false })`. Shell metacharacters are rejected outright with a 10s watchdog. |
| **SSRF Prevention** | DNS-Pinning Outbound Agents | Validates resolved IP addresses before request dispatch. Strictly blocks RFC 1918 private spaces and cloud metadata IP (`169.254.169.254`). |
| **Identity Protection**| Multi-Factor Authentication | Dual-Token JWT (15-min access / 7-day refresh), RFC 6238 TOTP, and HMAC-signed CyberPass passkeys. |
| **Data Encryption** | Field-Level Vault | Sensitive user tokens and audit data encrypted at rest via authenticated AES-256-GCM. |

---

<a id="quickstart"></a>
## 🚀 Quickstart & Local Development

### 1. Prerequisites
* **Node.js**: `v18.x` or `v20.x` LTS
* **npm**: `v9.x` or `v10.x`
* **MongoDB**: Local Community Server (`mongodb://127.0.0.1:27017/cybershield`) or a MongoDB Atlas URI

### 2. Installation
```bash
# 1. Clone the repository
git clone https://github.com/Kumar11rudra/CYBERSHIELD-X.git
cd CYBERSHIELD-X

# 2. Install all dependencies across root, server, and client
npm run install:all
```

### 3. Environment Configuration
```bash
cp server/.env.example server/.env
```
Populate the core variables in `server/.env`:
```ini
PORT=3001
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/cybershield
JWT_SECRET=your_at_least_64_character_ultra_secure_jwt_secret_key_here
CLIENT_URL=http://localhost:3000
SCAN_HMAC_KEY=your_hmac_signing_key_here
GEMINI_API_KEY=your_optional_gemini_api_key
GROQ_API_KEY=your_optional_groq_api_key
```

### 4. Launch Local Development Environment
```bash
# Concurrently starts Express backend (Port 3001) & React client (Port 3000)
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 📋 Environment Variables Reference

| Variable | Scope | Required | Default / Description |
| :--- | :---: | :---: | :--- |
| `PORT` | Server | No | Port number for Express API (default: `3001` or `5001`) |
| `NODE_ENV` | Server | Yes | Runtime environment (`development`, `test`, `production`) |
| `MONGO_URI` | Server | Yes | MongoDB Atlas connection string URI |
| `JWT_SECRET` | Server | Yes | Minimum 64-character secret key for signing access tokens |
| `CLIENT_URL` | Server | Yes | Allowed frontend origin for CORS (e.g. `https://www.cybershieldx.in`) |
| `SCAN_HMAC_KEY` | Server | Yes | Secret key for signing report tamper-detection fingerprints |
| `GEMINI_API_KEY` | Server | Optional | Google Gemini 2.5 Flash API key (cascades to fallback if omitted) |
| `GROQ_API_KEY` | Server | Optional | Groq API key (cascades across `llama-3.3-70b-versatile`, `qwen-qwq-32b`, `llama-3.1-8b-instant`) |
| `OPENROUTER_API_KEY` | Server | Optional | Optional OpenRouter free-tier API key before local Ollama fallback |
| `OLLAMA_BASE_URL` | Server | Optional | Local Ollama endpoint for self-hosted LLM backup (default: `http://127.0.0.1:11434`) |
| `ADMIN_EMAIL` | Server | Optional | Default admin email for database seeding |
| `ADMIN_USERNAME` | Server | Optional | Default admin username for database seeding |
| `ADMIN_PASSWORD` | Server | Optional | Default admin password for local development seed |
| `GOOGLE_CLIENT_ID` | Server | Optional | Google OAuth 2.0 Client ID for `POST /api/auth/google` ID-token verification |
| `ADMIN_PASSKEY_SECRET` | Server | Prod Req | Founder Master Passkey secret (fails closed in production if unset) |
| `CYBERPASS_SIGNING_KEY` | Server | Optional | Dedicated HMAC-SHA256 key for CyberPass™ badges (defaults to `JWT_SECRET`) |
| `WEBAUTHN_ORIGIN` | Server | Optional | Override RP origin allowlist for FIDO2 WebAuthn passkeys |
| `REACT_APP_API_URL` | Client | Optional | Custom backend API base URL (defaults to production backend) |
| `REACT_APP_GOOGLE_CLIENT_ID` | Client | Optional | Google Identity Services Client ID for Continue with Google UI |

---

<a id="testing"></a>
## 🧪 Testing & Verification

Run the verified frontend and backend test suites locally or in CI (`.github/workflows/main.yml` with MongoDB 7 service):

```bash
# ─── 1. Run Complete Client Test Suite (21 Suites) ────────────────────────
CI=true npm --prefix client test -- --watchAll=false --runInBand

# ─── 2. Compile Production Frontend Bundle ────────────────────────────────
CI=true npm --prefix client run build

# ─── 3. Run Server Security, SEO & Core Suites ────────────────────────────
cd server && NODE_ENV=test npx jest tests/zero_trust_auth_hardening.test.js tests/seo_and_repository_standards.test.js tests/canonical_125_tool_registry.test.js tests/cyberpass_authentication.test.js tests/threatFeed.test.js --forceExit

# ─── 4. Run Automated Production Release Verification ────────────────────
npm run verify:release
```

---

## 🌐 Authoritative REST API Reference

> **Production API Base**: `https://cybershield-x.onrender.com`

| Method | Endpoint | Description | Access Tier |
| :---: | :--- | :--- | :---: |
| `GET` | `/health` | Real-time platform and database health telemetry | Public |
| `POST` | `/api/auth/signup` | Register a new operator account | Public |
| `POST` | `/api/auth/login` | Universal 3-way login (returns JWT cookies & payload) | Public |
| `POST` | `/api/auth/google` | Verify Google ID Token and sign in / provision user | Public |
| `POST` | `/api/auth/cyberpass-login` | Cryptographic passkey / QR badge / TOTP authentication | Public |
| `POST` | `/api/auth/refresh` | Issue fresh 15-minute access token | Refresh Token |
| `GET` | `/api/auth/founder-totp-setup` | Retrieve Founder TOTP setup details | Admin RBAC |
| `GET` | `/api/auth/founder-cyberpass-badge` | Retrieve Founder CyberPass master badge | Admin RBAC |
| `GET` | `/api/threat-feed` | Live CISA Known Exploited Vulnerabilities feed (15m cached) | Public |
| `POST` | `/api/terminal/execute` | Execute allowlisted diagnostic binary in sandbox | JWT + Role |
| `POST` | `/api/terminal/cancel` | Emergency abort signal for running terminal command | JWT + Role |

---

## 🤝 Contributing

We welcome contributions from the cybersecurity and open-source community! Please review our **[CONTRIBUTING.md](CONTRIBUTING.md)** guidelines prior to submitting pull requests.

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/advanced-recon-scanner`)
3. Commit your changes using conventional commits (`git commit -m "feat(scanner): add SSL cipher suite auditor"`)
4. Verify all tests pass (`npm run build && npm --prefix client test -- --watchAll=false`)
5. Push to the branch and open a Pull Request

---

## 🔒 Responsible Security Disclosure

Security is our foremost priority. If you identify a security vulnerability in CyberShield X, please adhere to responsible disclosure practices:

* **Official Security Email**: [official.cybershieldx@gmail.com](mailto:official.cybershieldx@gmail.com)
* **GitHub Security Advisory**: [Open Private Advisory](https://github.com/Kumar11rudra/CYBERSHIELD-X/security/advisories/new)
* **Security Policy**: Detailed in [SECURITY.md](SECURITY.md) and [RFC 9116 security.txt](https://www.cybershieldx.in/.well-known/security.txt)
* **Response Commitment**: Initial acknowledgement within **48 hours**; high-severity patches deployed within **14 business days**.
* **Zero Public Exploits**: Please do not open public GitHub issues or post reproduction scripts publicly prior to patch deployment.

---

## 📄 MIT License

CyberShield X is open-source software licensed under the **[MIT License](LICENSE)**.

```
MIT License

Copyright (c) 2026 Anil Kumar — CyberShield X Core Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## ⚠️ Legal & Ethical Notice

> [!CAUTION]
> **CyberShield X is engineered strictly for authorized security research, defense, education, and certified penetration testing.**
>
> * All diagnostic capabilities, scanners, and playbooks must be executed **solely against infrastructure you own or have explicit written permission to assess**.
> * Unauthorized port scanning, vulnerability probing, or interception against third-party networks without authorization is **illegal** under international computer misuse laws (including the U.S. CFAA, EU NIS2, and the Indian Information Technology Act 2000).
> * The maintainers, contributors, and Anil Kumar assume **zero liability** for misuse or damages resulting from the use of this software.
>
> **Defend fearlessly. Operate ethically. Protect the digital frontier.**

---

<a id="contact"></a>
## 📬 Contact & Communications

| Channel | Destination | Description |
| :--- | :--- | :--- |
| **🌐 Production Platform** | [https://www.cybershieldx.in](https://www.cybershieldx.in) | Live CyberShield X command center |
| **📧 Direct Communications** | [official.cybershieldx@gmail.com](mailto:official.cybershieldx@gmail.com) | Core inquiries & partnerships |
| **👥 Core Team Workstation** | [https://www.cybershieldx.in/team](https://www.cybershieldx.in/team) | Team roster & operational profiles |
| **🐙 Official Repository** | [Kumar11rudra/CYBERSHIELD-X](https://github.com/Kumar11rudra/CYBERSHIELD-X) | Source code, issues & releases |
| **👤 Founder & Lead** | **Anil Kumar** | Founder & Cybersecurity Analyst |

---

<p align="center">
  Built with ❤️ by the <strong>CyberShield X Team</strong> · Deployed globally at <a href="https://www.cybershieldx.in">cybershieldx.in</a>
  <br/>
  <sub>CyberShield X Platform · Version v64.4.0 Production · Certified 2026 · All Rights Reserved</sub>
</p>
