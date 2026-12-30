# Docker test file for containerizing a nodejs app

# Start with a base image for nodejs
# Since we need to keep the overall image size as small as possible
# Using base nodejs image which is small is ideal, instead of using nodejs
# base image, we can use a smaller base image like 26-alpine provided the app
# runs node version 26
# === Layer 1 ===
FROM node:26-alpine3.25

# === Layer 2 ===
# Set working directory
WORKDIR /node-app

# === Layer 3 ===
# Copy the package.json and package_lockfile.json to the image
COPY package*.json .

# === Layer 4 ===
# Run the command to install the necessary dependencies for the app to run
RUN npm install 

# Copy the project files, ensure .dockerignore file is in the root dir
# which will prevents node modules and unwanted files to be copied into the
# image
# === Layer 5 ===
COPY . .

ENV DATA_FILE=/data/links.json
RUN mkdir /data && chown node:node /data


# === Layer 6 ===
# Since docker run as root user, set user to non-root
USER node

# === Layer 8 ===
# Expose the port the app will listen on
EXPOSE 3000

ENV PORT=3000

# === Layer 9 ===
# run the command to start the application using execute format
CMD [ "node", "index.js" ]
