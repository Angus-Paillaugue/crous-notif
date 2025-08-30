#!/bin/bash

# Build the Docker image
docker build -t anguspllg/crous-notif:latest -f$(dirname "$0")/../Dockerfile $(dirname "$0")/../
