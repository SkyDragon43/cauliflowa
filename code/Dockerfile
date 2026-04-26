# Node.js to build
FROM node:25-alpine AS build

# create directory
WORKDIR /code

# Install node dependencies
COPY package.json package-lock.json ./
# use clean install instead of install
RUN npm ci

# Copy relavent files to the directory
# Filtered using dockerignore, so we can just copy all the contents
COPY ./ ./

# Run vite build to make the actual site contents!
# This will put all the stuff in the ./dist folder
RUN npm run build

# Use nginx to actually host the site!
FROM nginx:alpine

# Copy the files for nginx to use
COPY --from=build /code/dist /usr/share/nginx/html