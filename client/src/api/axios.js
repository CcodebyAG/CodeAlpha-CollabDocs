import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
    headers: {
    'Content-Type': 'application/json', // every request will have this header in json
  },
});

// INTERCEPTORS run before every request and response
axiosInstance.interceptors.request.use(
    (config)=>{
        const token = localStorage.getItem('token');
        if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config; // return modified config object
    },
    (error)=>{
        return Promise.reject(error); // if something went wrong , then reject the promise with error
    }
);

axiosInstance.interceptors.response.use(
    (response)=>{
        return response;
    },
    (error)=>{
        const isAuthRoute = error.config?.url?.includes('/api/auth/login') || error.config?.url?.includes('/api/auth/signup');
         if (error.response?.status === 401 && !isAuthRoute){  // 401 means token in invalid or expired
            localStorage.removeItem('token');  // so just remove such token from local storage
            window.location.href = '/login';  // redirect user to login page for valid token 
         }
         return Promise.reject(error);
    }
);

export default axiosInstance;
