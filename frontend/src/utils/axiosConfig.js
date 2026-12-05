import axios from 'axios';

// Always send the auth cookie with requests made through the global axios object.
axios.defaults.withCredentials = true;

export default axios;
