# ♻️ Smart Waste Management System

A modern, responsive civic-tech web platform for managing and remediating hazardous biomedical and industrial waste.

---

## 📋 Project Problem & Solution Overview

### The Problem
Traditional municipal waste management relies on manual neighborhood inspections and verbal phone complaints with no visual evidence or real-time geolocation. This causes:
- Delayed reporting
- Inaccurate location identification
- Slow municipal response
- Limited citizen transparency
- Severe environmental and public health hazards from uncontained biomedical and toxic industrial waste

### The Proposed Solution
SmartWaste provides an end-to-end digital reporting and remediation loop:
$$\text{Report} \longrightarrow \text{Locate} \longrightarrow \text{Verify} \longrightarrow \text{Track} \longrightarrow \text{Resolve}$$

1. **REPORT**: Citizen captures and uploads photographic evidence of the waste.
2. **LOCATE**: The device's geolocation capability obtains the latitude and longitude coordinates of the waste site at the time of reporting.
3. **VERIFY**: Municipal health and pollution control authorities vet the report and classify hazard severity.
4. **TRACK**: The complaint is dispatched to field sanitation teams with live progress tracking.
5. **RESOLVE**: Sanitation workers follow safe disposal protocols and upload photographic proof before ticket closure.

---

## 🛠️ Technology Stack

- **Framework**: [React 18](https://react.dev/)
- **Bundler / Build Tool**: [Vite 5](https://vitejs.dev/)
- **Routing**: [React Router v6](https://reactrouter.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Styling**: Modern, responsive pure CSS with CSS custom properties (variables)
- **Language**: JavaScript (ES Modules, beginner-friendly functional components)

---

## 📁 Project Structure

```text
smart-waste-management-system/
├── public/
├── src/
│   ├── components/
│   │   ├── Button.jsx            # Reusable button (variants: primary, secondary, outline, text)
│   │   ├── Button.css
│   │   ├── Navbar.jsx            # Sticky responsive navbar with hamburger drawer
│   │   ├── Navbar.css
│   │   ├── Footer.jsx            # Project footer with links, disclaimer, and features
│   │   ├── Footer.css
│   │   ├── FeatureCard.jsx       # Reusable card with hover elevation and badges
│   │   ├── FeatureCard.css
│   │   ├── StepCard.jsx          # Reusable step/process card
│   │   ├── StepCard.css
│   │   ├── RoleCard.jsx          # Stakeholder card (Citizen, Authority, Worker)
│   │   ├── RoleCard.css
│   │   ├── ComingSoonModal.jsx   # Interactive modal for upcoming phase features
│   │   └── ComingSoonModal.css
│   ├── pages/
│   │   ├── Home.jsx              # Hero with workflow visual, Problems, Solution, Features, Stakeholders, CTA
│   │   ├── Home.css
│   │   ├── HowItWorks.jsx        # Problem breakdown, Solution formula, 5-Step timeline, Benefits
│   │   ├── HowItWorks.css
│   │   ├── Login.jsx             # Split screen with project highlights, password reveal, demo accounts
│   │   ├── Login.css
│   │   ├── Register.jsx          # Form validation, role note, verified registration success view
│   │   ├── Register.css
│   │   ├── ComingSoon.jsx        # Dedicated placeholder view for /report, /track, and dashboards
│   │   └── ComingSoon.css
│   ├── App.jsx                   # Central router, layout shell, and modal state
│   ├── App.css
│   ├── index.css                 # Design tokens, color system, CSS reset, typography
│   └── main.jsx                  # React 18 DOM mount point
├── index.html                    # HTML shell with Google Inter and Plus Jakarta Sans fonts
├── package.json                  # Dependencies and build scripts
└── vite.config.js                # Vite React plugin setup
```

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have **Node.js** (version 18 or newer) and **npm** installed.

### 2. Installation
Open a terminal in this project directory:

```bash
npm install
```

### 3. Run Development Server
Start the local Vite development server:

```bash
npm run dev
```

Visit the displayed local URL (typically `http://localhost:5173/`).

### 4. Build for Production
To generate an optimized production bundle:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## 👥 Demo Accounts (For Quick Evaluation)

On the `/login` page, you can click on any of the pre-configured **Demo Accounts** to autofill credentials:

| Role | Demo Email | Simulated Password | Target Module |
|---|---|---|---|
| **Citizen** | `citizen@smartwaste.demo` | `password123` | `/citizen/dashboard` |
| **Authority / Admin** | `admin@smartwaste.demo` | `password123` | `/admin/dashboard` |
| **Field Worker** | `worker@smartwaste.demo` | `password123` | `/worker/dashboard` |

Submitting any demo login displays a friendly modal explaining that citizen and authority dashboard authentication will be integrated in the next milestone.

---

## 📄 Initiative Note
Smart Waste Management System — Environmental Technology & Civic Systems, 2026.
