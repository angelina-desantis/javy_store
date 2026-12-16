# javy_store
EECS 4413 - Building ECommerce Systems Video Game Store!

## Running with Docker

### Prerequisites
- Install Docker Desktop

### Start the backend
1. Copy backend/.env.example to backend/.env
2. Fill in keys into backend/.env
3. From the backend folder build the image:

    ```powershell
    docker build -t javy-backend .
    ```

4. Run the container

    ```powershell
    docker run -p 8080:8080 --env-file .env javy-backend
    ```
