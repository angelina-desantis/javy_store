import { createClient } from "../createClient.js"

const wishlistClient = createClient(import.meta.env.VITE_BASE_API_URL);

export default wishlistClient;