# URL Shortener

A small Node.js (Express) web app that turns long URLs into short links, redirects visitors to the original URL, and counts clicks.

**Docker Hub:** https://hub.docker.com/r/<kayteedev>/url-shortener

## Build and run

```bash
docker build -t <dockerhub-username>/url-shortener:1.0 .
docker volume create links-data
docker network create app-net
docker run -d --name url-shortener --network app-net -v links-data:/data -p 3000:3000 <dockerhub-username>/url-shortener:1.0
```

Open http://localhost:3000.

To pull the published image instead of building it:

```bash
docker pull <kayteedev>/url-shortener:1.0
```

## How the volume works

The app saves its links to `/data/links.json` inside the container. The named volume `links-data` is mounted at `/data`, so the file is stored outside the container's own filesystem. If the container is removed and run again with the same volume, the links are still there.

## How the containers communicate

The app runs on a user-defined bridge network called `app-net`. Only one container runs here, so nothing else uses the network yet. Port mapping `3000:3000` makes the app reachable from the host at `localhost:3000`.

## Screenshots

See the `screenshots/` folder.
