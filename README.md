# JAVY Store
This is our project for EECS 4413 - Building E-Commerce Systems.
We chose to make a video game store. Game details like covers, screenshots, genres and platforms come from the IGDB database.

## Live Demo
The store and API are deployed on Render:

- **Website:** https://javy-frontend.onrender.com/
- **API docs (Swagger UI):** https://javy-backend.onrender.com/public/swagger-ui/index.html

If the site hasn't been used in the last 15 minutes, the first page load can take up to a minute while the backend starts up.
What we would recommend when testing is to open the API docs, wait for that to load, send a login request (or any request that doesn't require authentication), and then if that's successful, load the actual website. 
This way, you know for sure that the backend is warmed up before visiting the website. 

## Features
The features we support are segmented by customers and administrators.

### Customers
- Browsing the video game catalog, with search, sorting, and filters for genre, platform, theme, price and stock
- Viewing a game's details, including screenshots, rating, similar games and stock level (with a low stock warning)
- Adding items to their shopping cart with or without authenticating
- Creating a wishlist
- Writing, editing and deleting game reviews
- Checking out on one page, using a saved card and addresses or entering new ones
- Signing up or logging in at checkout, which claims the guest cart and merges it with any cart already on the account
- Viewing past orders and their details
- Updating basic profile details like their name
- Saving up to 3 cards, billing addresses, and shipping addresses

### Administrators
- Viewing all games in the catalog, with their stock levels
- Adding new games to the catalog, and editing a game's price, stock and active status
- Viewing all customers and their orders
- Manually editing a customer's details, including their saved addresses
- Viewing sales history, filtered by customer, game or date
- Viewing sales metrics, like sales over time, sales by genre, orders by shipping status and best-selling games

The admin panel is a separate page at `/admin.html`. Logging in with an admin account goes there automatically.

### Payments
There is no real payment gateway. Payments are stubbed so that any card number ending in `0000` is declined, and every other card is accepted.

## Tech Stack
Our stack uses a React frontend with a Spring Boot backend, and a PostgreSQL database provided through Supabase.

- **Frontend:** React 19, React Router and Axios, built with Vite
- **Backend:** Spring Boot 4 on Java 21, with Spring Security (JWT login) and Spring Data JPA
- **Database:** PostgreSQL on Supabase
- **Game data:** the IGDB API

## Project Structure
```
javy_store/
├── frontend/   React app (customer store and admin panel)
└── backend/    Spring Boot REST API
```

The backend is split into a package per service: `auth_service`, `user_service`, `game_service`, `catalog_service`, `cart_service`, `wishlist_service`, `review_service`, `order_service` and `report_service`, plus `shared` for config and error handling.

## Local Development
For information on how to run the frontend and backend, please refer to the `README.md` files in the `/frontend` and `/backend`, respectively.

Start the backend first, since the frontend gets all of its data from the backend API. By default, the backend runs at `http://localhost:8080` and the frontend at `http://localhost:5173`.

The backend's API docs (Swagger UI) are at `http://localhost:8080/public/custom.html` while it's running.

## Deployment
Both the frontend and backend are deployed on Render. For the settings we used, see the "Deploying to Render" sections in the `README.md` files in `/frontend` and `/backend`.
