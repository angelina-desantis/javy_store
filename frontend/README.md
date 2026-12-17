# JAVY — Frontend

## Overview

The **JAVY Frontend** is a React application that provides the user interface for our e-commerce platform. 

## Development Setup

### 1. Clone the Repository
```
git clone https://github.com/angelina-desantis/javy_store.git
```

### 2. Navigate to the Frontend
```
cd frontend
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```
cp .env.example .env
```

Set the value for:

-   `VITE_BASE_API_URL` — the base URL of the backend API (SpringBoot server), including `/api`. For example, `http://localhost:8080/api`.
    

### 4. Install Dependencies
```
npm install
```

### 5. Start the Development Server
```
npm run dev
```

Open the app in your browser:
```
http://localhost:5173
```

## Running with Docker

Build the image. The backend URL is built into the app, so set it here:
```
docker build --build-arg VITE_BASE_API_URL=http://localhost:8080/api -t javy-frontend .
```

Run the container on port 5173, since that's the address the backend allows requests from:
```
docker run -p 5173:80 javy-frontend
```

Open the app in your browser:
```
http://localhost:5173
```

## Deploying to Render

The frontend is deployed on Render as a **Static Site**. It's live at:
```
https://javy-frontend.onrender.com/
```

### Settings

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |

### Environment Variables

-   `VITE_BASE_API_URL` — the deployed backend's URL: `https://javy-backend.onrender.com/api`.

### Rewrite Rule

After the site was created, we went to the **Redirects/Rewrites** page and added this rule:

| Source | Destination | Action |
|---|---|---|
| `/*` | `/index.html` | Rewrite |

This allows pages like `/checkout`, which aren't their own files, to load without showing a 404. Real files, like `/admin.html` are served regularly.
