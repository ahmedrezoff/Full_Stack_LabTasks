# Lab 13 – Docker and CI/CD

This lab deploys the Lab 12 e-commerce store. The store image contains the built React frontend and the NestJS API. Axios sends requests to the same server under /api. PostgreSQL runs in its own container and saves data in a Docker volume.

## Start the store with Docker

Run the following from this folder with Docker Desktop running and Node.js 24 available.

```powershell
node scripts/setup-env.mjs
docker compose pull
docker compose up -d --wait
node scripts/smoke.mjs
```

Open [the store](http://127.0.0.1:3013). The smoke check creates a test account and order. The database stays on Docker’s private network. Compose waits for PostgreSQL, then runs the migration and seed before starting the store.

To build and run directly from this checkout, use these commands after setup.

```powershell
docker build -t lab13-store:local .
$env:STORE_IMAGE = 'lab13-store:local'
docker compose up -d --wait
```

## GitHub Actions

The [Lab 13 workflow](../../.github/workflows/lab13.yml) runs for Lab 13 changes in pull requests and pushes to main. It can also be started manually.

1. Build the image using the locked dependencies and deploy it with Compose in a test environment. The smoke check loads the React bundle, reads products from PostgreSQL, signs in, edits the cart, and verifies a saved order.
2. On main, publish the tested image to GitHub Container Registry (GHCR) with the commit SHA as its tag.
3. Pull that image on a fresh runner, deploy it with Compose, and run the same checks. Promote it to latest only after they pass. The Actions summary records the image digest.
4. Pull the verified image on the target Docker host and run the same Compose stack. The runner’s verification deployment ends after the checks. The local host keeps serving the store until stopped.

To redeploy an earlier verified build, set STORE_IMAGE to its GHCR digest in .env and run docker compose pull followed by docker compose up -d --wait. Keep the volume to preserve orders. This lab has one schema migration. A later schema change may need a separate database rollback plan.
