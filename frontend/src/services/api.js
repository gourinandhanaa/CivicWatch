import axios from 'axios';

// Shared Axios instance. Authentication is carried by the httpOnly "token"
// cookie the API sets at login, so no token is stored or attached by JavaScript.
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1',
  withCredentials: true
});

export default api;
