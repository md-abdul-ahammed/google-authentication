import axios from 'axios';

class ApiClient {
  constructor() {
    this.client = axios.create({
      baseURL: process.env.REACT_APP_API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          
          try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
              const response = await this.refreshToken(refreshToken);
              const { accessToken } = response.data;
              
              localStorage.setItem('accessToken', accessToken);
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // Redirect to login
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            window.location.href = '/login';
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(userData) {
    return this.client.post('/auth/register', userData);
  }

  async login(credentials) {
    return this.client.post('/auth/login', credentials);
  }

  async refreshToken(refreshToken) {
    return this.client.post('/auth/refresh', { refreshToken });
  }

  async logout() {
    return this.client.post('/auth/logout');
  }

  async getProfile() {
    return this.client.get('/auth/profile');
  }


  async handleGoogleCallback(code) {
    return this.client.post('/auth/google/callback', { code });
  }

  async verifyOtp(otpData) {
    return this.client.post('/auth/verify-otp', otpData);
  }

  // User endpoints
  async getUsers() {
    return this.client.get('/users');
  }

  async getUserById(id) {
    return this.client.get(`/users/${id}`);
  }

  // Package endpoints
  async getPackages() {
    return this.client.get('/public/packages');
  }


  // Generic request method
  async request(config) {
    return this.client(config);
  }
}

export const apiClient = new ApiClient();
