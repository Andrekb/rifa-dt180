import axios from 'axios';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: 'http://localhost:3001/api',
  timeout: 10000,
});

// API service functions
export const apiService = {
  // Fetch all raffle numbers with their status
  getAllRaffleNumbers: async () => {
    try {
      console.log('Fetching all raffle numbers...');
      const response = await apiClient.get('/raffle-numbers');
      console.log('Raffle numbers response:', response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error fetching raffle numbers:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch raffle numbers'
      };
    }
  },

  // Reserve a number for a session
  reserveNumber: async (number, sessionId) => {
    try {
      console.log(`Reserving number ${number} for session ${sessionId}`);
      const response = await apiClient.post(`/raffle-numbers/${number}/reserve`, { sessionId });
      console.log(`Reserve response for number ${number}:`, response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error(`Error reserving number ${number}:`, error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to reserve number'
      };
    }
  },

  // Release a reserved number
  releaseNumber: async (number, sessionId) => {
    try {
      console.log(`Releasing number ${number} for session ${sessionId}`);
      const response = await apiClient.delete(`/raffle-numbers/${number}/reserve`, {
        data: { sessionId }
      });
      console.log(`Release response for number ${number}:`, response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error(`Error releasing number ${number}:`, error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to release number'
      };
    }
  },

  // Complete purchase of a number
  purchaseNumber: async (number, sessionId, userId) => {
    try {
      console.log(`Purchasing number ${number} for session ${sessionId} and user ${userId}`);
      const response = await apiClient.post(`/raffle-numbers/${number}/purchase`, {
        sessionId,
        userId
      });
      console.log(`Purchase response for number ${number}:`, response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error(`Error purchasing number ${number}:`, error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to purchase number'
      };
    }
  },

  // Create a new user
  createUser: async (userData) => {
    try {
      const response = await apiClient.post('/users', userData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to create user' 
      };
    }
  },

  // Create a new session
  createSession: async (userId = null) => {
    try {
      const response = await apiClient.post('/sessions', { userId });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to create session' 
      };
    }
  }
};