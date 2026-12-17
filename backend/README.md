# JAVY — Backend

## Overview

The **JAVY Backend** is a Spring Boot application that provides the REST API for our e-commerce platform. It uses Java 21 and a PostgreSQL database.

## Development Setup

### 1. Clone the Repository
```
git clone https://github.com/angelina-desantis/javy_store.git
```

### 2. Navigate to the Backend
```
cd backend
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```
cp .env.example .env
```

Set the values for:

-   `PORT` — the port the server runs on. Defaults to `8080`.
-   `SPRING_DATASOURCE_URL` — the JDBC URL of the PostgreSQL database, including the username and password. For example, `jdbc:postgresql://localhost:5432/javy?user=postgres&password=postgres`.
-   `JWT_SECRET` — the secret key used to sign login tokens.
-   `IGDB_CLIENT_ID` — the client ID for the IGDB API (from the Twitch developer console).
-   `IGDB_CLIENT_SECRET` — the client secret for the IGDB API.

Optional:

-   `REPORTS_TIMEZONE` — the store's time zone for order dates and sales reports. Defaults to `America/Toronto`.

### 4. Start the Server
```
./mvnw spring-boot:run
```

On Windows, use `mvnw.cmd spring-boot:run` instead.

The API runs at:
```
http://localhost:8080/api
```

### 5. View the API Docs

With the server running, open Swagger UI in your browser:
```
http://localhost:8080/public/custom.html
```

## Running with Docker

Build the image:
```
docker build -t javy-backend .
```

Run the container:
```
docker run -p 8080:8080 --env-file .env javy-backend
```

**Note:** This will not work unless Docker Desktop is installed.

## Deploying to Render

The backend is deployed on Render as a **Web Service** using its Dockerfile, since Render doesn't run Java directly. It's live at:
```
https://javy-backend.onrender.com
```

The API docs are at:
```
https://javy-backend.onrender.com/public/swagger-ui/index.html
```

### Environment Variables

We used the same variables as in the backend's `.env`.