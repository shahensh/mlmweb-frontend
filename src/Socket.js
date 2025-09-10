import { io } from "socket.io-client";

// Use your deployed backend URL
const URL = "https://mlmweb-backend.onrender.com";

export const socket = io(URL, {
  autoConnect: false // We will connect manually when the user is ready
});