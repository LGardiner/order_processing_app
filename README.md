# Order Processing Application

A simple order processing interface with live status updates built with React (frontend) and Node.js (backend).

## Project Structure

```
order-processing-app/
├── frontend/          # React + TypeScript frontend (Vite)
├── backend/           # Node.js + Express + TypeScript backend
└── README.md
```

## AI Assistance Disclosure
I used LLMs to help build this. Mostly to accelerate boilerplate code generation. I consider LLMs to be a useful tool, I don't think they're perfect or trustworthy. Building something from scratch with a small context and no existing patterns, I feel it would've been more stupid not to use Copilot. In the same way we use create-react-app, intellisense, autocomplete or even ORM generation tools I like to use LLMs to my advantage.

With that said, I have read, tweaked or written every functional line of code and am prepared to justify and discuss all decisions.

## Getting Started

### Backend
1. Navigate to backend directory: `cd backend`
2. Install dependencies: `npm install`
3. Start development server: `npm run dev-backend`
4. Server runs on: http://localhost:3001

### Frontend
1. Navigate to frontend directory: `cd frontend`
2. Install dependencies: `npm install` (already done)
3. Start development server: `npm run dev-frontend`
4. Frontend runs on: http://localhost:5173

## Style Scripts
- `npm run sass` Compile Sass to CSS once
- `npm run sass:watch` Watch for changes and recompile automatically
- `npm run sass:build` Compile with compressed output for production

## Features
- Submit orders with customer name and product selection
- Real-time order status updates (Pending → Processing → Completed)
- Form validation with error handling
- Network error handling with retry logic
- TypeScript throughout both frontend and backend

## API Endpoints
- `POST /api/orders` Submit a new order
- `GET /api/orders` Fetch all orders with current status

## Order Status Flow
1. **Pending** Initial status when order is submitted
2. **Processing** After 2 seconds
3. **Completed** After additional 8 seconds (10 seconds total)

### Why Polling Over WebSockets?
- Simpler implementation given the time constraints
- No additional server infrastructure
- Adequate for the frequency requirements (2 seconds)

## TODOs

Given the time constraints here are some TODOs that I would address to improve the solution in order of priority

1. Base urls, timeout lengths, http headers and other settings are hard coded. Ideally these would be managed using configs or environment variables.
2. Middleware error handling and logging on the server.
3. Input Sanitization. There's nothing to prevent XSS or SQL injection but I thought that would be a waste of time.
4. Rate limiting. Currently the API has no protection.
5. Validation possibly driven by schema and an ORM. I've added some validation for fun and UX but it's "magic business rules". It's also duplicated serverside and clientside which is ugly but I've run out of time.
6. Integration / Automated testing of the front end using playwright or selenium.
7. Localization. I've harded coded 'en-NZ' in the front end as the locale for dates and numbers. Localization would also drive hardcoded strings in the UI.
8. API Documentation.


## Known Bugs

If the server is not running the app displays an error screen. It keeps polling but does not exit the error screen unless handleRetry is called. Either stop polling or restart when a 200 response is received.