# Crewly by IkramiFy

**Your AI team at work**

Crewly is your AI employee team for Pakistani small businesses. Five specialized agents work together on one shared business data layer, in English, Roman Urdu and Urdu — by voice or typing. Talk in any language, Crewly understands.

**Live App:** https://ikramify.github.io/ikramify-crewly/

## The Problem

Small shops run on notebooks, scattered WhatsApp orders and memory. Ledger, orders, marketing, customer replies and daily accounts eat the owner's whole day — and English business software does not fit how Pakistan actually works.

## The 5 Agents

| Agent | Job | Example task |
|---|---|---|
| 🛒 Sales Agent | Orders, sales tracking | `2 biryani order Ahmed 700` |
| 📒 Khata Agent | Udhaar, payments, balances | `Ahmed ka 500 udhaar likho` |
| 📣 Marketing Agent | WhatsApp/Facebook posts, offers | `Chicken biryani post banao` |
| 💬 Support Agent | Price, delivery, timing replies | `Delivery available hai?` |
| 🧭 Manager Agent | Daily report, insights, recovery plan | `Aaj ki report do` |

A smart task router sends any task to the right agent automatically.

## Pages

- **Home** — product landing with agent team, plans and FAQ
- **Dashboard** — KPI command center, 7-day sales chart, agent activity feed
- **Agents** — 5 agent consoles with active/paused toggles
- **Workflows** — automation: order confirmation, udhaar reminder, daily report, low-stock alert, welcome message
- **Customers** — CRM with balances, order counts, WhatsApp message copy
- **Marketing** — content generator (tone + language), saved posts
- **Reports** — daily/weekly reports, best customer, top product, pending recovery
- **Pricing** — Free / Pro / Business plans, payment methods and billing FAQ
- **About** — mission, story, founder Ikramullah Soomro, values and journey
- **Contact** — Contact with IkramiFy Team: Developers (highlighted), Marketing Specialists and General, plus email/WhatsApp/GitHub/LinkedIn
- **Developers** — developer preview, integration steps, agent skill format, task example and roadmap

## Architecture

- Multi-page static web app (HTML/CSS/JavaScript), GitHub Pages ready
- Shared core engine in `assets/app.js`: Roman Urdu intent parsing, number-word parsing (*paanch sau* = 500), agent task routing, report and content generation
- Professional working mode: clean empty start, data persists in the browser via localStorage, no account needed
- Design: warm paper `#FAF7F2`, deep forest `#14432F`, warm amber `#E9A13B`, Fraunces + Inter, mobile bottom navigation

## Roadmap

- WhatsApp Business API integration for real message sending
- Voice tasks in Roman Urdu
- Multi-shop and team access
- Inventory and supplier management
- Cloud sync with accounts

## Built by

**Ikramullah Soomro** — DevOps Engineer, IkramiFy
GitHub: https://github.com/Ikramify · LinkedIn: https://www.linkedin.com/in/ikram-somro-830501390 · Portfolio: https://linktr.ee/ikramportfolio · Email: ikramifystudio@gmail.com

## Contact form

The Contact page form submits directly (no visitor email login) via FormSubmit AJAX to ikramifystudio@gmail.com. **One-time setup:** the first submission triggers a FormSubmit activation email to the owner — open it and click **Activate** once, after which all contact messages arrive by email.
