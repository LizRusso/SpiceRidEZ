# SpiceRidEZ

A mobile ride-share app for Grenada, with a rider side for booking trips and a driver side for handling them.

Grenada doesn't have a ride-share app built around how people there actually get around and pay. SpiceRidEZ is a working preview of one, built for riders and drivers on the island.

> **Status:** This is a preview build that runs on one device, not a live transport service. Riders and drivers share trip data on the same device. Real dispatch, driver ID checks, payments and payouts aren't built yet, and the fares shown are examples, not approved rates.

## What it does

**For riders**
- Pick a pickup spot and destination from a place picker
- See the route on a map before booking
- Follow a trip from request to drop-off on its own trip screen
- Check past trips in the Activity tab

**For drivers**
- A separate Drive tab for taking and working through trips

**Account and payments**
- An account screen and a payments screen for choosing how to pay
- Planned payment methods: cash, cards, bank transfers and direct bank charges

**Languages:** English, Spanish, French, German and Chinese

## Built with

- **Mobile app:** React Native with Expo, TypeScript
- **API:** Node.js 24 and Express 5
- **Database:** PostgreSQL with Drizzle ORM
- **API contract:** OpenAPI, with Orval generating typed client hooks and Zod validation schemas
- **Tooling:** pnpm workspaces, esbuild
- **Built on:** Replit, using Replit Agent for AI-assisted development

## Project structure

```
artifacts/
  isle-ride/       Expo mobile app (rider, driver, activity and account tabs)
  api-server/      Express API
lib/
  db/              Database schema
  api-spec/        OpenAPI specification
```

## Running locally

Use Node.js 24 and pnpm, and provide a PostgreSQL database through `DATABASE_URL`.

```bash
pnpm install
pnpm --filter @workspace/db run push           # apply the database schema
pnpm --filter @workspace/api-server run dev    # API on port 5000
pnpm --filter @workspace/isle-ride run dev     # Expo mobile app
```

## Roadmap

- Live dispatch that matches riders with nearby drivers
- Driver sign-up with identity checks
- Electronic payments through a provider that supports businesses and bank accounts based in Grenada
- Driver payouts
- Approved fare rates

## About me

I'm Elizabeth Russo. I have an MBA in Organizational Behavior and HR Management. I build web and mobile apps with AI-assisted development, with a focus on workforce management tools like scheduling. I also build WordPress/Elementor sites. I'm available for freelance work on [Upwork](https://www.upwork.com/freelancers/lizrusso4you).
