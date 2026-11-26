import api from './api';

// Lấy danh sách tất cả sách
export const getBooks = async () => {
    const response = await api.get('/Books');
    return response.data;
};

// Lấy thông tin một cuốn sách theo mã
export const getBookById = async (id) => {
    const response = await api.get(`/Books/${id}`);
    return response.data;
};

// Thêm sách mới
export const createBook = async (bookData) => {
    const response = await api.post('/Books', bookData);
    return response.data;
};

// Cập nhật thông tin sách
export const updateBook = async (id, bookData) => {
    const response = await api.put(`/Books/${id}`, bookData);
    return response.data;
};

// Xóa sách
export const deleteBook = async (id) => {
    const response = await api.delete(`/Books/${id}`);
    return response.data;
};