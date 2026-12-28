FROM golang:1.27-alpine AS build
WORKDIR /src
# Copied before the code, so packages only download again when they change.
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN mkdir /photos && CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/ ./cmd/...

# Only the programs, without a shell. Doesn't run as root.
FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/ /
# Where photos go without S3. Keep it in a volume, or they are gone with the container.
COPY --from=build --chown=nonroot:nonroot /photos /data/photos
ENV PHOTO_DIR=/data/photos
EXPOSE 8080
ENTRYPOINT ["/api"]
