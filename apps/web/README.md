# Shop Flow Web

Next.js frontend for the Shop Flow API.

## Structure

- `src/app`: App Router pages, layouts, and global styles.
- `src/components`: Reusable layout and UI components.
- `src/features`: Feature-specific components and client logic.
- `src/services`: API-facing service modules.
- `src/lib`: Shared infrastructure helpers.
- `src/config`: Runtime configuration.
- `src/types`: Shared TypeScript types.
- `src/hooks`: Reusable React hooks.
- `src/utils`: Small frontend utilities.

## Running Locally

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The app expects the API at `NEXT_PUBLIC_API_URL`.
