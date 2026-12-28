# Taft Eats

Helps students around Taft quickly decide where to eat, using honest reviews from other students.

It started as school work for CCAPDEV last year, and is now being rebuilt from scratch.

## The goal

One place any student around Taft can trust to answer "where do we eat?" in seconds, even with a short break and a small budget.

- **Find:** every place to eat near campus, by landmark, budget, distance or cuisine, in a list or on a map
- **Decide:** full menus with prices, and honest reviews from real students
- **Share:** students review the places they've tried and save their favorites
- **Keep it honest:** owners update their own page and reply to reviews, and admins remove fake ones

## Run it

```bash
cd client
npm install
npm run dev
```

Then open http://localhost:5173

Or run everything in Docker, from the root folder: the real build of the site, the Go server and Postgres.

```bash
cp .env.example .env   # only the first time, then change the password in it
docker compose up --build
```

Then open http://localhost:3000. The server is at http://127.0.0.1:8080/healthz, only on your computer. If something else uses a port, change it in `.env`.

The database keeps its data between runs, and also the first password. `docker compose down --volumes` deletes both.

## Check it

In `client`:

```bash
npm run typecheck   # types
npm test            # rules, such as filters and prices
npm run lint        # common mistakes in the code
npm run unused      # leftover files, code and packages
npm run test:e2e    # the real build, in phone and laptop browsers
npm run size        # how heavy the site is, after test:e2e or a build
```

In `server`, with Docker running for the last one:

```bash
go test ./...                      # rules and answers
go test -tags=integration ./...    # also with a real database
```

After changing a `.sql` file, run `go generate ./...`. Never edit a migration that is already on `dev`. Add a new one.

GitHub runs all of these on every push to `dev` and every pull request. It also looks for unsafe code and packages, and builds the Docker image.
