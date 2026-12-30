# Looking after the server

## Photos

They go in a Docker volume, which needs no setup. To keep them at Cloudflare R2, or anywhere else that speaks S3, fill in the `S3_` lines of `.env` and set `PHOTO_STORE=s3`. Photos don't move by themselves when you switch, so copy the files over first, with the same names.

The server saves every photo again as JPEG in three sizes, without hidden details such as where it was taken. Photos that never become part of a place are deleted after two days.

## Remove a bad place or person

New places show for everyone right away, so look at the newest ones now and then:

```bash
docker compose exec server /admin list-recent
docker compose exec server /admin hide kuyas-grill    # unhide brings it back
docker compose exec server /admin block <account>     # unblock brings everything back
```

Blocking keeps someone out and hides every place, review and dish they posted. The account is the last part of the address of their page, and `list-recent` shows it too. Nothing is ever deleted. The photos of a hidden place still open for someone who kept their exact address.

## Publish the server

Once a change is on `main` and every check passed, GitHub builds the server and publishes it as `ghcr.io/mbchavez27/taft-eats-server`. `latest` is the newest one, and each also has the full id of its commit as a tag, for going back. If one check fails, nothing is published.

It needs `DATABASE_URL`, a volume at `/data/photos` or the `S3_` settings, and at least 1 GB of memory for opening large photos. It brings the tables up to date by itself when it starts. Nothing runs it on a real site yet, because there is no host.
