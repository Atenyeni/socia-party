// src/api.js
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Enhanced fetch wrapper that automatically adds the Authorization header
 * and attempts to parse JSON responses consistently.
 */
export async function fetchApi(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    // If body is FormData (for file uploads in future), browser sets Content-Type boundary automatically
    if (options.body instanceof FormData) {
        delete headers['Content-Type'];
    }

    const config = {
        ...options,
        headers,
    };

    const url = `${API_BASE_URL}${endpoint}`;

    try {
        const response = await fetch(url, config);
        
        // Handle 204 No Content
        if (response.status === 204) {
            return { data: null, response };
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || data.message || `API request failed with status ${response.status}`);
        }

        return { data, response };
    } catch (error) {
        console.error(`API Error on ${endpoint}:`, error);
        throw error; // Re-throw so components can handle specific UI states
    }
}

// Convenience methods
const api = {
    get: (endpoint, options) => fetchApi(endpoint, { method: 'GET', ...options }),
    post: (endpoint, body, options) => fetchApi(endpoint, { method: 'POST', body: JSON.stringify(body), ...options }),
    put: (endpoint, body, options) => fetchApi(endpoint, { method: 'PUT', body: JSON.stringify(body), ...options }),
    delete: (endpoint, options) => fetchApi(endpoint, { method: 'DELETE', ...options }),
};

export default api;
