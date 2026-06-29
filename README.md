# KaryaKita

KaryaKita is a demo-ready, full-stack design assistant for Southeast Asian small businesses, social sellers, student founders, freelancers, and local agencies. It turns a guided business brief into three structured visual directions, then lets the user refine, save, duplicate, and export a mock design specification.

This is an original product concept inspired by the broad prompt-to-design workflow of make.design. It does not copy the reference product's interface, branding, copy, assets, or source code.

## Product idea

Most prompt-first creative tools assume the user already knows how to brief a designer. KaryaKita replaces the intimidating empty prompt with six familiar questions:

1. Where are your customers?
2. What kind of business is this for?
3. What do you want to make?
4. Where will people see it?
5. How should it feel?
6. What details should people know?

Every generation returns three deliberately different directions:

- **Clean & premium** — restrained, credible, and spacious
- **Bold promo** — high-contrast and offer-led
- **Local warm** — friendly, familiar, and practical

Each direction includes headline and CTA copy, a colour palette, font mood, channel size, design rationale, visual preview, and refinement history.

## How it differs from make.design

| Broad prompt-to-design product | KaryaKita MVP |
| --- | --- |
| Starts primarily from an open prompt | Starts from a guided local business brief |
| General global design use cases | SEA markets, merchants, channels, and campaign moments |
| User interprets the output | Explains why each direction works |
| Generic format adaptation | WhatsApp, Shopee, Lazada, menu board, print, and local social presets |
| Chat is the main way to correct results | Plain-language quick refinements plus free text |

## SEA-focused improvements

- Eleven market presets: Malaysia, Singapore, Indonesia, Thailand, Vietnam, Philippines, Brunei, Cambodia, Laos, Myanmar, and Timor-Leste.
- Familiar businesses including kopitiams, nasi lemak shops, tuition centres, clinics, salons, phone repair shops, social sellers, and tour businesses.
- English, Bahasa Malaysia, Bahasa Indonesia, Chinese, Thai, Vietnamese, and Filipino design-language choices.
- Local channel presets for WhatsApp, Instagram, TikTok, Facebook, Shopee, Lazada, websites, posters, cards, and menu boards.
- Seeded templates for Hari Raya, Chinese New Year, Deepavali, 11.11, cafe menus, tuition enrolment, clinic reminders, salon packages, and startup launches.
- Friendly microcopy designed for non-designers.

## Tech stack

- **Frontend:** React 19, React Router, Vite, Lucide icons, custom responsive CSS
- **Backend:** Node.js 24, Express 5
- **Database:** SQLite through Node's built-in `node:sqlite` module
- **Auth:** Local demo token flow (not production authentication)
- **Design generation:** Deterministic HTML/CSS mock concepts with structured copy and visual metadata
- **Tests:** Node's built-in test runner with an API integration flow

Node.js **24 or newer** is recommended because the project uses the built-in SQLite module.

## Setup and run

From the project folder:

```powershell
npm.cmd install
npm.cmd run seed
npm.cmd run dev
```

Then open [http://localhost:5173](http://localhost:5173). The Express API runs at [http://localhost:8787](http://localhost:8787).

To test a production build:

```powershell
npm.cmd run build
npm.cmd start
```

Open [http://localhost:8787](http://localhost:8787); Express serves the built frontend and API together.

On PowerShell systems where script execution blocks `npm.ps1`, use `npm.cmd` as shown above.

## Demo account

- Email: `demo@karyakita.co`
- Password: `demo123`
- Starting balance after reseeding: 84 demo credits

Run `npm.cmd run seed` at any time to restore the initial demo data.

## Main flows

- Original responsive landing page and visible demo access
- Seeded dashboard with projects, a brand kit, templates, and usage summary
- Six-step design brief with SEA markets and practical business choices
- Three simulated design directions per generation (6 credits)
- Plain-language refinement suggestions and free-text refinement (1 credit)
- Persistent refinement history, saved selection, duplication, and mock export
- Filterable project library
- SEA-oriented template library
- Brand kit creation and saved brand foundations
- Credit balance and itemised usage history

## API endpoints

All authenticated endpoints expect `Authorization: Bearer <demo-token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `POST` | `/api/auth/login` | Demo login |
| `POST` | `/api/auth/register` | Create a local demo user |
| `GET` | `/api/me` | Current user and credit balance |
| `GET` | `/api/markets` | SEA market presets |
| `GET` | `/api/dashboard` | Dashboard projects, kits, templates, and stats |
| `POST` | `/api/briefs` | Create a project and design brief |
| `POST` | `/api/projects/:id/generate` | Create three mock directions and use 6 credits |
| `GET` | `/api/projects` | List and filter projects |
| `GET` | `/api/projects/:id` | Project, brief, generations, and history |
| `POST` | `/api/projects/:id/duplicate` | Duplicate a project and its directions |
| `POST` | `/api/generations/:id/refine` | Refine a direction and use 1 credit |
| `POST` | `/api/generations/:id/save` | Save a selected direction |
| `GET/POST` | `/api/brand-kits` | List or create brand kits |
| `GET` | `/api/templates` | List or filter templates |
| `GET` | `/api/usage` | Credit summary and history |

## Quality checks

```powershell
npm.cmd run seed
npm.cmd run check
npm.cmd run build
```

The integration test covers demo login, brief creation, generation, refinement, and save.

## MVP limitations

- Visual generation is simulated with structured HTML/CSS templates; no AI image model is connected.
- Export produces a useful text design specification, not a final PNG, PDF, or editable design file.
- Authentication and passwords are intentionally simplified for local demonstration and are not production-safe.
- Credits model product usage but have no payment integration or monetary value.
- Brand kits are stored and displayed; applying a kit automatically during generation is a planned next step.
- Localization is visible in presets and selected generated copy, but the complete interface remains English-first.

## Future improvements

1. Connect an image/design model and store generated assets in object storage.
2. Add brand-kit application, logo upload, and product-image upload to the brief.
3. Add editable text and layout controls with PNG/PDF/Figma export.
4. Build deeper copy localization with native-language review.
5. Add team comments, approval states, and client share links.
6. Replace demo auth with secure sessions, password hashing, rate limiting, and real billing.
7. Measure which guided choices reduce refinements and wasted credits.

