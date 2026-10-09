import axiosInstance from './axios';

// Improve selected text
export const improveText = async (text) => {
  const response = await axiosInstance.post('/api/ai/improve', { text });
  return response.data;
};

// Summarize document
export const summarizeDocument = async (content) => {
  const response = await axiosInstance.post('/api/ai/summarize', { content });
  return response.data;
};

// Continue writing
export const continueWriting = async (content) => {
  const response = await axiosInstance.post('/api/ai/continue', { content });
  return response.data;
};

