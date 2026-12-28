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

### Photos

They go in a Docker volume, which needs no setup. To keep them at Cloudflare R2, or anywhere else that speaks S3, fill in the `S3_` lines of `.env` and set `PHOTO_STORE=s3`. Photos don't move by themselves when you switch, so copy the files over first, with the same names.

The server saves every photo again as JPEG in three sizes, without hidden details such as where it was taken. Photos that never become part of a place are deleted after two days.

### Remove a bad place or person

New places show for everyone right away, so look at the newest ones now and then:

```bash
docker compose exec server /admin list-recent
docker compose exec server /admin hide kuyas-grill    # unhide brings it back
docker compose exec server /admin block <account>     # unblock brings everything back
```

Blocking keeps someone out and hides every place, review and dish they posted. The account is the last part of the address of their page, and `list-recent` shows it too. Nothing is ever deleted. The photos of a hidden place still open for someone who kept their exact address.

## Check it

In `client`:

```bash
npm run typecheck   # types
npm test            # rules, such as filters and prices
npm run lint        # common mistakes in the code
npm run unused      # leftover files, code and packages
npm run test:e2e    # the real build, in phone and laptop browsers, needs Docker
npm run size        # how heavy the site is, after test:e2e or a build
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

GitHub runs all of these on every push to `dev` and `main`, and every pull request. It also looks for unsafe code and packages, and builds the Docker image.

## Publish the server

Once a change is on `main` and every check passed, GitHub builds the server and publishes it as `ghcr.io/mbchavez27/taft-eats-server`. `latest` is the newest one, and each also has the full id of its commit as a tag, for going back. If one check fails, nothing is published.

It needs `DATABASE_URL`, a volume at `/data/photos` or the `S3_` settings, and at least 1 GB of memory for opening large photos. It brings the tables up to date by itself when it starts. Nothing runs it on a real site yet, because there is no host.
