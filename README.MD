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

With [Docker](https://docs.docker.com/get-docker/) installed, from the root folder:

```bash
cp .env.example .env
docker compose up --build --detach
docker compose exec server /admin seed   # fills it with made-up places
```

Then open http://localhost:3000

## More

- [Working on the site](docs/development.md)
- [Looking after the server](docs/server.md)
