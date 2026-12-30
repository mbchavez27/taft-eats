# Working on Taft Eats

## Run it

You need Docker, and Node 24 for working on the site. Only the first time, from the root folder:

```bash
cp .env.example .env   # then change the password in it
docker compose up --build --detach server
docker compose exec server /admin seed   # made-up places to work with
```

For working on the site, with changes showing right away:

```bash
docker compose up --detach server
cd client
npm install
npm run dev
```

Then open http://localhost:5173

Or run everything in Docker, with the real build of the site:

```bash
docker compose up --build
```

Then open http://localhost:3000. The server is at http://127.0.0.1:8080/healthz, only on your computer. If something else uses a port, change it in `.env`.

The database keeps its data between runs, and also the first password. `docker compose down --volumes` deletes both, and the photos people added.

To look at the database in the browser:

```bash
docker compose up --detach adminer
```

Then open http://127.0.0.1:8082/?pgsql=db&username=taft_eats&db=taft_eats and sign in with the password from `.env`. Changes there are real and can't be undone. `docker compose stop adminer` turns it off.

## Check it

In `client`:

```bash
npm run typecheck   # types
npm test            # rules, such as filters and prices
npm run lint        # common mistakes in the code
npm run unused      # leftover files, code and packages
npm run test:e2e    # the real build, in phone and laptop browsers, needs Docker
npm run size        # how heavy the site is, after test:e2e or a build
npm run lighthouse  # speed and accessibility scores, needs the site running with samples
```

In `server`, with Docker running for the last one:

```bash
go test ./...                      # rules and answers
go test -tags=integration ./...    # also with a real database
```

No test can touch your own data or the real site. Each kind has its own place to run:

| Tests | Answer the question | Run with |
|---|---|---|
| Unit | Are the rules right? | nothing else. The client's can't even use the network |
| Mock | Does it ask for the right thing, and handle every answer? | a fake server or database, in the test itself |
| Integration | Is the right data saved and found? | a new Postgres for every test, from `internal/testdb`, and a new S3 storage |
| Browser | Does the whole site work? | `docker-compose.test.yml`, with its database only in memory |

Rules belong in unit tests, not in the slower ones. Only get a database from `internal/testdb`, never from `DATABASE_URL`.

After changing a `.sql` file, run `go generate ./...`. Never edit a migration that is already on `dev`. Add a new one.

GitHub runs all of these on every push to `dev` and `main`, and every pull request. It also scores the site with Lighthouse, on the page of each run, looks for unsafe code and packages, and builds the Docker image.
