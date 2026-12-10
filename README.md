# Real Autotorium 

Autotorium is a 3-tier JDM vehicle configurator featuring strict part fitment validation, live pricing calculations, a saved garage, and a dual **Customer / Technician** shop-floor Kanban workflow.

## Project Structure
- `src/` — Java 23 & JavaFX 21 desktop application (Customer builder + Technician shop-floor bay board)
- `web/` — React 18 & Vite 6 web application (`autotorium.vercel.app`)
- `database_schema.sql` — 3NF relational database schema (Vehicles, PartCategories, Parts, Compatibility)

---

## Prerequisites & Environment Setup

### 1. For the Web Application (`web/`)
- **Node.js:** v18.0 or higher (includes `npm`)
- **Browser:** Any modern browser (Chrome, Edge, Firefox, Safari) — uses `localStorage` to persist saved garage builds and shop-floor work-order tickets with zero external database setup required.

### 2. For the JavaFX Desktop Application (`src/`)
- **Java Development Kit (JDK):** Java 21 or Java 23
- **Build Tool:** Apache Maven 3.9+ (automatically downloads **JavaFX 21** dependencies from `pom.xml`)

---

## How to Run the System

### Option A: Run the React Web Application
1. Open a terminal and navigate into the `web` directory:
   ```bash
   cd web
