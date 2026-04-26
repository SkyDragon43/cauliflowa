# Node.js to build
FROM node:25-alpine AS build

# create directory
WORKDIR /code

# copy relavent files to the directory
COPY src ./src
COPY public ./public
COPY index.html package.json package-lock.json tsconfig.json ./

# Install node dependencies
RUN npm install


# Run vite build to make the actual site contents!
# This will put all the stuff in the ./dist folder
RUN npm run build


# Use nginx to actually host the site!
FROM nginx

# Copy the files for nginx to use
COPY --from=build /code/dist /usr/share/nginx/html