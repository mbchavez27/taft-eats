#!/bin/sh
# Runs the server and database of docker-compose.test.yml for the browser tests, full of samples. Needs Docker.
set -eu
cd "$(dirname "$0")/../.."

compose() {
  docker compose --file docker-compose.test.yml --env-file /dev/null "$@"
}
remove() {
  trap - EXIT INT TERM
  compose down --volumes
}
trap remove EXIT
trap 'exit 0' INT TERM

# What an interrupted run left behind.
compose down --volumes
compose up --build --detach server
compose exec -T server /admin seed

# In the background, because a shell only listens for signals while it waits.
compose logs --follow server &
wait $!
