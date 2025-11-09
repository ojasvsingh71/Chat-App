import axios from 'axios';
import Constants from 'expo-constants';

const API_URL = process.env.API_URL;

const api = axios.create({ baseURL: API_URL });

export default api;
