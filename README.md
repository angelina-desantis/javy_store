# javy_store
EECS 4413 - Building ECommerce Systems Video Game Store!

## Running with Docker

### Prerequisites
- Install Docker Desktop

### Start the backend
1. Navigate to the Backend 
   ```
   cd backend
   ```
2. Copy .env.example template to .env
   ```
   cp .env.example .env
   ```
3. Fill in keys for the .env file
4. Build the image:

    ```powershell
    docker build -t javy-backend .
    ```

4. Run the container

    ```powershell
    docker run -p 8080:8080 --env-file .env javy-backend
    ```
