
import api from './api';

// Lấy danh sách phiếu mượn
export const getRegisterBooks = async () => {
    const response = await api.get('/Registerbooks');
    return response.data;
};

// Lấy thông tin phiếu mượn theo mã độc giả và mã sách
export const getRegisterBookById = async (readerId, bookId) => {
    const response = await api.get(
        `/Registerbooks/${readerId}/${bookId}`
    );
    return response.data;
};

// Tạo phiếu mượn mới
export const createRegisterBook = async (registerBookData) => {
    const response = await api.post('/Registerbooks', registerBookData);
    return response.data;
};

// Cập nhật phiếu mượn hoặc xác nhận trả sách
export const updateRegisterBook = async (readerId, bookId, registerBookData) => {
    const response = await api.put(
        `/Registerbooks/${readerId}/${bookId}`,
        registerBookData
    );
    return response.data;
};

// Xóa phiếu mượn
export const deleteRegisterBook = async (readerId, bookId) => {
    const response = await api.delete(
        `/Registerbooks/${readerId}/${bookId}`
    );
    return response.data;
};
