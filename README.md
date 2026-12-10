# Autotorium 

Autotorium is a 3-tier JDM vehicle configurator and workshop management system. It combines strict part-to-chassis fitment validation and live dynamic pricing for customers with a real-time, 3-column Kanban shop-floor bay board for technicians.

Live Web Deployment: autotorium.vercel.app

Course: INSY 4325-004 (Fall 2026 — Group 6)

System Architecture

The application follows a Three-Tier Layered Architecture (UI → Business Logic → Persistence / DAO):

Presentation Tier (UI):

Web Frontend (web/): Built with React 18, Vite 6, JavaScript (JSX), and custom CSS.

Desktop Client (src/): Built with Java 23 and JavaFX 21.

Dual-Role Views: Supports both Customer View (platform selection, fitment-filtered customization, live pricing, saved garage, and order submission) and Technician View (interactive shop-floor Kanban board: 1. Queued → 2. In the Bay → 3. Ready for Pickup).

Business Logic Tier (src/service/ConfiguratorService.java):

Enforces strict chassis-to-part fitment rules (getCompatiblePartsForVehicle).

Calculates real-time running totals (calculateTotalPrice = basePrice + Σ part modifiers).

Manages garage build snapshots, work-order ticket creation, and live synchronization when a customer edits a build that is still waiting in the shop queue (PENDING).

Persistence Tier (src/dao/ & database_schema.sql):

3NF Relational Schema (database_schema.sql): Normalized across Vehicles, PartCategories, Parts, and the many-to-many VehicleCompatibility bridge table.

DAO Repositories: VehicleDAO, PartCategoryDAO, PartDAO, VehicleCompatibilityDAO, GarageDAO, and TicketDAO (backed by in-memory/SQL repositories in Java and localStorage persistence in the React web app).

Project Directory Structure

Autotorium-main/
├── README.md                  # Setup, environment requirements, and run instructions
├── pom.xml                    # Maven configuration & JavaFX 21 dependencies
├── database_schema.sql        # 3NF SQL schema and seed data
├── src/                       # Java 23 & JavaFX 21 Desktop Application
│   ├── AutotoriumApp.java     # Main JavaFX entry point
│   ├── Launcher.java          # Non-modular launcher wrapper for IDE/JAR execution
│   ├── Main.java              # Console unit test & fitment verification runner
│   ├── dao/                   # Data Access Objects (Vehicle, Part, Compatibility, Garage, Ticket)
│   ├── model/                 # Domain models (Vehicle, Part, GarageBuild, BuildTicket, etc.)
│   ├── service/               # Business logic tier (ConfiguratorService.java)
│   └── ui/                    # JavaFX Customer & Technician UI (ConfiguratorView.java)
└── web/                       # React 18 & Vite 6 Web Application
    ├── package.json           # Node.js dependencies and npm scripts
    ├── vite.config.js         # Vite bundler configuration
    ├── index.html             # Web entry HTML
    ├── public/cars/           # 12 JDM vehicle images and attribution credits
    └── src/
        ├── App.jsx            # Root state, Customer/Technician role switcher, and live queue sync
        ├── data/catalog.js    # 12 JDM vehicles, parts catalog, and fitment matrix
        ├── hooks/             # localStorage state hooks (useSavedBuilds.js, useTickets.js)
        └── components/        # Navbar, Hero, Platforms, Configurator, BuildSummary, SavedBuildsDrawer, ShopTickets


Prerequisites & Environment Setup

## Tech Stack & Tooling
- **Web Frontend (`web/`):** React 18, Vite 6, JSX, and CSS — initially prototyped using **Base44** and refined in VS Code with GitHub Copilot before deployment to Vercel (`autotorium.vercel.app`).
- **Desktop Client (`src/`):** Java 23 & JavaFX 21 (built with Apache Maven) implementing the same 3-tier MVC + DAO architecture.
- **Database Schema (`database_schema.sql`):** 3NF relational schema covering `Vehicles`, `PartCategories`, `Parts`, and `Compatibility`.

> **Note for Reviewers:** Because Base44 exports standard React + Vite source code, no Base44 CLI, account, or external plugin is required to run the `web/` application locally—only **Node.js (v18+)** and `npm`.

Before running the system, ensure the following platforms and tools are installed on your machine:

1. Web Application Prerequisites (web/)

Node.js: Version 18.0.0 or higher (includes npm). Download from nodejs.org.

Web Browser: Any modern browser (Chrome, Edge, Firefox, or Safari). No external database server is required—saved builds and shop tickets persist automatically in browser localStorage.

2. Desktop Application Prerequisites (src/)

Java Development Kit (JDK): JDK 21 or JDK 23 (ensure JAVA_HOME is configured in your system PATH).

Apache Maven: Version 3.9.0 or higher. Maven will automatically download the required JavaFX 21 (javafx-controls, javafx-fxml) packages defined in pom.xml.

Installation & Running the System

Option A: Running the React Web Application (web/)

Open a terminal and navigate into the web folder:

cd web


Install all required npm packages (react, react-dom, vite, @vitejs/plugin-react):

npm install


Start the Vite development server:

npm run dev


Open the local URL shown in your terminal (by default: http://localhost:5173).

(Optional) To create an optimized production build:

npm run build


Option B: Running the JavaFX Desktop Application (src/)

Open a terminal in the root project directory (the folder containing pom.xml).

Compile the project and launch the JavaFX desktop UI using Maven:

mvn clean javafx:run


(Optional) To run the automated console fitment and pricing unit tests (Main.java):

mvn test-compile exec:java -Dexec.mainClass="Main"


Running without Maven (IDE / CLI): If launching Launcher.java directly in IntelliJ IDEA, Eclipse, or VS Code, ensure the JavaFX 21 SDK lib directory is configured in your VM options:

--module-path /path/to/javafx-sdk-21/lib --add-modules javafx.controls,javafx.fxml


End-to-End Walkthrough & Testing Guide

Build a Vehicle (Customer View):

Select any of the 12 JDM platforms (e.g., Toyota Supra MK4, Nissan Skyline R34, Honda NSX NA1).

Browse upgrades by category; only verified compatible parts for that chassis are enabled, and the running total updates immediately.

Save & Submit to the Shop Floor:

Enter an optional build name and click Save build to garage, or enter a customer name and click Submit to shop floor →.

Saved builds can also be opened in the Saved Builds drawer and sent to the shop via Send to Shop →.

Live Queue Synchronization (Editing a Queued Build):

Open Saved Builds, click Load build to bring an existing build back onto the workbench, add or remove parts, and click Save build to garage.

Any matching ticket still in 1. Queued (PENDING) automatically updates its parts list and price estimate on the shop floor without creating a duplicate work order. Once a ticket moves to 2. In the Bay, it is locked from customer edits.

Work the Shop Floor (Technician View):

Click the Technician toggle in the top navigation bar (OFF → ON) to switch to the workshop Kanban board.

Advance tickets across bays using Move to Bay → (1. Queued → 2. In the Bay) and Mark Build Ready ✓ (2. In the Bay → 3. Ready for Pickup)
