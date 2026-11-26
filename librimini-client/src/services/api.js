
import axios from 'axios';

// Khởi tạo Axios để kết nối ASP.NET Core Web API
const api = axios.create({
    baseURL: 'http://localhost:5123/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Tự động đính kèm JWT Token vào mỗi request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
