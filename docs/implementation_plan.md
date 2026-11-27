# Implementation Plan: Smart Waste Management System (Public Website)

Build the public website portion of the **Smart Waste Management System** college Community Service Project (CSP) prototype using React, Vite, React Router, Lucide icons, and modern, beginner-friendly CSS.

## User Review Required

> [!NOTE]
> The project will be initialized in `C:\Users\bhava\.gemini\antigravity\scratch\smart-waste-management-system`.
> You can easily open this folder as your active workspace in your code editor or Antigravity.

No breaking changes or third-party paid services are involved. All authentication and future portals (Citizen, Authority, Worker) are simulated via client-side prototypes and friendly "Coming Soon" components as specified.

---

## Architecture & Page Map

- **Framework**: React 18 + Vite (JavaScript)
- **Routing**: `react-router-dom` (BrowserRouter with NavLink for active styling)
- **Icons**: `lucide-react`
- **Styling**: Pure CSS with structured CSS files / modules (`index.css`, `App.css`, component/page CSS) utilizing clean CSS custom properties (variables) for consistent colors, shadows, and spacing.
- **Routes**:
  - `/` — **Home** (Hero with interactive workflow visual, Problem cards, 5-stage Solution approach, Key Features, Who Benefits, Final CTA)
  - `/how-it-works` — **How It Works** (Hero, The Problem, Our Solution, 5-Step responsive timeline, User Roles, Expected Benefits)
  - `/login` — **Login** (Left branding banner, Login card, show/hide password, "Remember me", Demo accounts autofill buttons for Citizen/Admin/Worker, friendly portal modal on submit)
  - `/register` — **Register** (Form with full validation, role selector defaulting to Citizen, interactive error states, success transition screen)
  - `/report` — **Report Waste Placeholder** (`ComingSoon` page/modal)
  - `/track` — **Track Complaint Placeholder** (`ComingSoon` page/modal)
  - `/citizen/dashboard`, `/admin/dashboard`, `/worker/dashboard` — **Portal Placeholders** (`ComingSoon` page with informative role context)

---

## Proposed Changes

### Project Initialization & Setup

#### [NEW] `package.json`
- Project name: `smart-waste-management-system`
- Dependencies: `react`, `react-dom`, `react-router-dom`, `lucide-react`
- DevDependencies: `vite`, `@vitejs/plugin-react`

#### [NEW] `vite.config.js`
- Standard Vite configuration for React with local dev server port 5173.

#### [NEW] `index.html`
- SEO meta tags, title: "SmartWaste — Smart Waste Management System", Google Inter font link, favicon.

---

### Core Layout & Styles

#### [NEW] `src/index.css`
- Design tokens: CSS variables for primary green (`#16a34a`, `#15803d`), light green (`#dcfce7`), dark green (`#14532d`), dark neutrals (`#0f172a`, `#334155`), background (`#f8fafc`), card surfaces (`#ffffff`), borders, shadows, and typography.
- Global resets, responsive breakpoints, smooth scrolling, and accessibility focus styles.

#### [NEW] `src/App.css`
- Layout styling for main app shell, navbar height offset, footer alignment.

#### [NEW] `src/App.jsx`
- Main router configuration using `BrowserRouter`, global `Navbar`, `<main>` content container, and `Footer`.

#### [NEW] `src/main.jsx`
- React entry point rendering `<App />` into `#root`.

---

### Reusable Components (`src/components/`)

#### [NEW] `Navbar.jsx` & `Navbar.css`
- Responsive navbar with logo (`♻️ SmartWaste`), links (`Home`, `How It Works`, `Report Waste`, `Track Complaint`), right-side buttons (`Login`, `Register`).
- Active link highlighting with `NavLink`.
- Mobile hamburger menu button with animated toggle and accessible mobile drawer.
- "Coming Soon" trigger for "Report Waste" and "Track Complaint" if clicked directly in navigation or direct routing.

#### [NEW] `Footer.jsx` & `Footer.css`
- Slogan, quick navigation links, project feature list, demo contact info (`support@smartwaste.demo`), copyright notice mentioning 2026 CSP college prototype.

#### [NEW] `Button.jsx` & `Button.css`
- Reusable button supporting `variant` (`primary`, `secondary`, `outline`, `text`), `size` (`sm`, `md`, `lg`), optional leading/trailing icons, full-width prop, and accessibility attributes.

#### [NEW] `FeatureCard.jsx` & `StepCard.jsx` & `RoleCard.jsx`
- Reusable presentation cards with hover elevation, icon badges, and clean typography.

#### [NEW] `ComingSoonModal.jsx` & `ComingSoonModal.css`
- Modal dialog notifying user that Citizen / Authority / Worker features are in development, with options to dismiss or learn more in "How It Works".

---

### Pages (`src/pages/`)

#### [NEW] `Home.jsx` & `Home.css`
1. **Hero**: Headline, subheadline, CTA buttons ("Report Waste" triggering modal/route, "How It Works"). Right column: visual workflow diagram card (Citizen -> Photo + GPS -> Platform -> Authority -> Worker -> Resolved).
2. **Why Smart Waste Management? (Problem Section)**: 5 distinct cards with icons (Delayed Reporting, Poor Location Tracking, Slow Response, Limited Transparency, Environmental & Health Risks).
3. **Our Smart Approach (Solution Section)**: 5 sequential stages (Report -> Locate -> Verify -> Track -> Resolve) with detailed explanations.
4. **Key Features**: 6 feature cards (Photo-Based Reporting, GPS Location, Complaint Verification, Status Tracking, Task Assignment, Resolution Evidence).
5. **Built for Everyone (Who Benefits)**: 3 role cards (Citizens, Authorities, Field Workers).
6. **Final CTA**: Large call-to-action banner with "Learn How It Works" and "Get Started" (navigates to `/register`).

#### [NEW] `HowItWorks.jsx` & `HowItWorks.css`
1. **Hero**: "How SmartWaste Works" & subtitle.
2. **The Problem**: Detailed breakdown of traditional manual and phone-based waste management limitations.
3. **Our Solution**: Formulaic breakdown (Photo + GPS + Digital Reporting + Verification + Worker Assignment + Tracking + Evidence).
4. **Five-Step Workflow (Interactive Timeline)**: Horizontal timeline on desktop and vertical timeline on mobile with step indicators, icons, and descriptions.
5. **User Roles**: In-depth cards for Citizen, Authority, and Field Worker.
6. **Expected Benefits**: 6 benefit cards (Faster Reporting, Accurate Location, Better Communication, Transparent Tracking, Improved Accountability, Better Waste Management).

#### [NEW] `Login.jsx` & `Login.css`
- Split-screen layout (desktop) / single column (mobile).
- Left: Project illustration/branding graphic emphasizing biomedical & industrial waste tracking.
- Right: Login form with Email, Password (with toggleable show/hide password icon), "Remember me", and "Forgot password?".
- Demo Accounts quick-fill bar (Citizen, Admin, Worker).
- On submit: Displays an interactive "Portal Coming Soon" notification for the respective role dashboard.
- Link to register page.

#### [NEW] `Register.jsx` & `Register.css`
- Form fields: Full Name, Email, Mobile Number, Area / Location, Password, Confirm Password, Role selection (default Citizen).
- Client-side validation:
  - Required checks
  - Email format validation
  - 10-digit mobile number validation
  - Password minimum 6 characters
  - Password match validation
- Success screen upon valid submission with checkmark icon and "Continue to Login" button.

#### [NEW] `ComingSoon.jsx` & `ComingSoon.css`
- Dedicated placeholder page for `/report`, `/track`, and `/citizen/dashboard`, `/admin/dashboard`, `/worker/dashboard` with friendly messaging and a "Back to Home" button.

---

## Verification Plan

### Automated Build Verification
1. Run `npm install` inside `smart-waste-management-system`.
2. Run `npm run build` using Vite to verify there are zero build/transpilation errors and all imports resolve cleanly.

### Manual / Browser Verification
1. Run `npm run preview` or start the dev server and test:
   - Navigation between Home (`/`), How It Works (`/how-it-works`), Login (`/login`), Register (`/register`).
   - Placeholder routes `/report` and `/track`.
   - Responsive behavior: mobile menu toggle at viewport widths < 768px.
   - Form validation in Register (invalid email, mismatch password, short password, empty fields) and success state.
   - Demo account autofill and submission behavior in Login.
   - Five-step workflow layout on How It Works page (horizontal on desktop, responsive stack on mobile).
