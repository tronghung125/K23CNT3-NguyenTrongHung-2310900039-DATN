
import api from './api';

// Lấy danh sách độc giả
export const getReaders = async () => {
    const response = await api.get('/Readers');
    return response.data;
};

// Lấy thông tin một độc giả theo mã
export const getReaderById = async (id) => {
    const response = await api.get(`/Readers/${id}`);
    return response.data;
};

// Thêm độc giả mới
export const createReader = async (readerData) => {
    const response = await api.post('/Readers', readerData);
    return response.data;
};

// Cập nhật thông tin độc giả
export const updateReader = async (id, readerData) => {
    const response = await api.put(`/Readers/${id}`, readerData);
    return response.data;
};

// Xóa độc giả
export const deleteReader = async (id) => {
    const response = await api.delete(`/Readers/${id}`);
    return response.data;
};
