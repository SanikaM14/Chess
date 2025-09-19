# Chess Game (React)

A simple two-player chess game built with React. It renders a chessboard UI, allows moving pieces, and includes a basic scoreboard UI. The project uses Create React App and Bootstrap 5 for styling.

## Features
- Interactive chessboard UI (`src/components/Board.js` and `src/components/Square.js`)
- Scoreboard component (`src/components/Scoreboard.js`)
- Modern UI via Bootstrap 5

## Tech Stack
- React 18
- Create React App (react-scripts)
- Bootstrap 5 (via CDN in `public/index.html`)

## Getting Started
Prerequisites:
- Node.js (v16+ recommended)
- npm

Install dependencies and start the dev server:

```bash
npm install
npm start
```

The app will be available at http://localhost:3000

## Scripts
- `npm start` — Start development server
- `npm run build` — Create production build in `build/`
- `npm test` — Run tests (if any are defined)

## Project Structure
```
chess-game/
├─ public/
│  └─ index.html
├─ src/
│  └─ components/
│     ├─ Board.js
│     ├─ Square.js
│     └─ Scoreboard.js
├─ package.json
└─ README.md
```

## License
This project has no license declared. Add one if you plan to distribute it.
