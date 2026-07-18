import axiosInstance from './axios';

// Get all documents for logged in user
export const fetchDocuments = async () => {
  const response = await axiosInstance.get('/api/documents');
  return response.data;
};

// Get single document
export const fetchDocument = async (id) => {
  const response = await axiosInstance.get(`/api/documents/${id}`);
  return response.data;
};

// Create new document
export const createDocument = async (data) => {
  const response = await axiosInstance.post('/api/documents', data);
  return response.data;
};

// Update document
export const updateDocument = async (id, data) => {
  const response = await axiosInstance.put(`/api/documents/${id}`, data);
  return response.data;
};

// Delete document
export const deleteDocument = async (id) => {
  const response = await axiosInstance.delete(`/api/documents/${id}`);
  return response.data;
};

// Get version history
export const fetchVersions = async (id) => {
  const response = await axiosInstance.get(`/api/documents/${id}/versions`);
  return response.data;
};

// Save version
export const saveVersion = async (id, data) => {
  const response = await axiosInstance.post(`/api/documents/${id}/versions`, data);
  return response.data;
};

// Restore version
export const restoreVersion = async (docId, versionId) => {
  const response = await axiosInstance.put(
    `/api/documents/${docId}/versions/${versionId}/restore`
  );
  return response.data;
};

// Delete version
export const deleteVersion = async (docId, versionId) => {
  const response = await axiosInstance.delete(
    `/api/documents/${docId}/versions/${versionId}`
  );
  return response.data;
};

export const addCollaborator = async (id, data) => {
  const response = await axiosInstance.post(`/api/documents/${id}/collaborators`, data);
  return response.data;
};

export const removeCollaborator = async (id, userId) => {
  const response = await axiosInstance.delete(`/api/documents/${id}/collaborators/${userId}`);
  return response.data;
};