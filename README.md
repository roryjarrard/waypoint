# Waypoint

Waypoint is a focused project and task management application for individuals. It's also a portfolio and learning project, built incrementally so that each architectural decision stays understandable and defensible.

See [`docs/product.md`](docs/product.md) for full product scope and [`docs/data-persistence.md`](docs/data-persistence.md) for persistence architecture. Additional standards will be added to `docs/` as the project evolves — check there before making changes.

## Live Demo

[Try Waypoint](https://waypoint-rho-two.vercel.app)

Sign in with the demo account to explore two sample projects and their tasks.

- **Email:** `demo@waypoint.example`
- **Password:** `WaypointDemo2026!`

This account is shared. Changes to its projects and tasks are visible to
other visitors. Please use sample information only.

## Tech Stack

- [Next.js](https://nextjs.org) (App Router) with React 19
- PostgreSQL + Prisma (local via Docker Compose, Neon for staging/production)
- Tailwind CSS v4
- Deployed on Vercel

GraphQL is implemented through GraphQL Yoga and currently supports project and task queries backed by PostgreSQL and Prisma. Mutations will be added as write workflows are introduced. Zustand remains intentionally deferred until the application requires shared client-side state. See `docs/product.md` for the planned sequence.

## Getting Started

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the result.

## Commands

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run start` — run production build
- `npm run lint` — run ESLint
- `npm test` - run the GraphQL boundary tests

## Local GraphQL Development

The GraphQL endpoint is available only during local development:

```text
http://localhost:3000/api/graphql
```

Set the deterministic seed-user ID in `.env.local`:

```env
WAYPOINT_SEED_USER_ID=00000000-0000-4000-8000-000000000001
```

Seed the local database with the same identity:

```bash
WAYPOINT_SEED_USER_ID=00000000-0000-4000-8000-000000000001 npm exec prisma db seed
```

Then start the application:

```bash
npm run dev
```

Opening the endpoint in a browser displays GraphiQL.

List the development user’s projects:

```graphql
query Projects {
  projects {
    id
    name
    description
  }
}
```

Retrieve one owned project with its tasks:

```graphql
query Project($id: ID!) {
  project(id: $id) {
    id
    name
    description
    tasks {
      id
      title
      status
      priority
      dueDate
    }
  }
}
```

Use variables such as:

```json
{
  "id": "00000000-0000-4000-8000-000000000101"
}
```

Request identity comes from server-side configuration. It is not accepted from GraphQL arguments or request headers. Until authentication is implemented, the GraphQL endpoint returns `404` outside local development.

## Project Status

Waypoint supports authenticated project and task management using Next.js,
GraphQL Yoga, Prisma, and PostgreSQL.

Users can create, edit, and delete projects, and manage tasks with titles,
descriptions, statuses, priorities, and optional due dates. Task creation and
editing use modal forms, and deletion requires confirmation. Change task status 
directly from a card, filter by status or priority, hide completed tasks, and 
sort by due date.

Firebase Authentication provides email/password registration and sign-in,
HTTP-only server sessions, protected application routes, and sign-out.
Project and task reads and writes are scoped to the authenticated user.

The GraphQL test suite contains 18 passing tests. GraphQL code generation
and Zustand remain deferred until they provide clear value.
