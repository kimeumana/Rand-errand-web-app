# RAND - Errand Management System

A modern web-based platform that connects taskers (people posting errands) with doers (people completing errands).

## Features

- 🎨 Modern purple-themed UI design
- 📊 Dashboard with statistics and activity feed
- 📋 Errand management with filtering and search
- 💬 Real-time chat between taskers and doers
- ⭐ Review and rating system
- 👥 User management (Taskers & Doers)
- 📈 Reports and analytics
- ⚙️ Settings and preferences

## Prerequisites

- Node.js (v16 or higher)
- npm (comes with Node.js)

## Installation

1. **Install Node.js** (if not already installed):
   - Download from: https://nodejs.org/
   - Install the LTS version
   - Restart your terminal/IDE after installation

2. **Install dependencies**:
   ```bash
   npm install
   ```

## Running the Application

Start the development server:
```bash
npm run dev
```

The application will be available at:
- **Local**: http://localhost:5173
- The terminal will show the exact URL

## Build for Production

```bash
npm run build
```

## Project Structure

```
project rand/
├── src/
│   ├── components/      # Reusable UI components
│   │   ├── Layout.jsx
│   │   ├── Sidebar.jsx
│   │   ├── TopBar.jsx
│   │   ├── ErrandList.jsx
│   │   ├── ErrandDetails.jsx
│   │   ├── ChatPanel.jsx
│   │   └── ProfilePanel.jsx
│   ├── pages/          # Page components
│   │   ├── Dashboard.jsx
│   │   ├── Errands.jsx
│   │   ├── Taskers.jsx
│   │   ├── Doers.jsx
│   │   ├── Reviews.jsx
│   │   ├── Reports.jsx
│   │   └── Settings.jsx
│   ├── App.jsx         # Main app component
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── index.html
├── package.json
└── vite.config.js
```

## Technology Stack

- **React 18** - UI library
- **React Router** - Routing
- **Vite** - Build tool and dev server
- **CSS3** - Styling with custom properties

## Design Theme

- **Primary Color**: #6C63FF (Purple)
- **Secondary Color**: #8A7AFF (Light Purple)
- **Accent Color**: #B8B3FF (Lavender)
- **Font**: Poppins (Google Fonts)

## Troubleshooting

### Node.js not found
- Make sure Node.js is installed and added to your system PATH
- Restart your terminal/IDE after installation
- Verify installation: `node --version` and `npm --version`

### Port already in use
- Change the port in `vite.config.js` or use: `npm run dev -- --port 3000`

### Dependencies not installing
- Delete `node_modules` folder and `package-lock.json` (if exists)
- Run `npm install` again
- Check your internet connection

## License

This project is for educational purposes.

