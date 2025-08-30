# Frontend Overview for the Project

The frontend of this project is built with **modern React tooling** and TypeScript, providing a type-safe and fast development experience. The main technologies used include:

- **React** – for building the UI components.
- **TypeScript** – for type safety and reducing runtime errors.
- **Vite** – as the build tool and development server, offering fast Hot Module Replacement (HMR).
- **Zustand** – for lightweight state management across the app.
- **TanStack Query (React Query)** – for efficient data fetching, caching, and server state management.
- **TailwindCSS / NativeWind** – for styling and utility-first CSS.

## Running the Project Locally

1. **Install dependencies:**

- npm install

2. **Start the development server:**

- npm run dev

This will run the app locally with hot reloading at a URL like http://localhost:5173.

## Build for production (optional):

- npm run build

## Deployment on Vercel

The project can be deployed easily to Vercel since it is a Vite + React SPA (Single Page Application). Steps:

- Go to Vercel and create a new project.
- Import your repository and choose the Vite framework preset.
- Vercel automatically detects `npm run build` as the build command.
- Click Deploy. The app will be live with a Vercel URL, and any future pushes to the main branch can automatically trigger redeploys.

## Additional Notes

- The frontend does not include server-side rendering (SSR) since it is a SPA. All data fetching happens client-side using TanStack Query.
- Environment variables can be configured in Vercel via the dashboard for API endpoints.
- The project uses ESLint with type-checked rules for code quality, ensuring maintainable and error-free code.
