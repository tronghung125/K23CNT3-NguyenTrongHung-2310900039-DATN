import api from './api';

// Lấy danh sách thẻ mượn
export const getRegisterCards = async () => {
    const response = await api.get('/RegisterCards');
    return response.data;
};

// Lấy thông tin thẻ mượn theo mã độc giả
export const getRegisterCardById = async (readerId) => {
    const response = await api.get(`/RegisterCards/${readerId}`);
    return response.data;
};

// Thêm thẻ mượn
export const createRegisterCard = async (registerCardData) => {
    const response = await api.post('/RegisterCards', registerCardData);
    return response.data;
};

// Cập nhật thẻ mượn
export const updateRegisterCard = async (readerId, registerCardData) => {
    const response = await api.put(
        `/RegisterCards/${readerId}`,
        registerCardData
    );
    return response.data;
};

// Xóa thẻ mượn
export const deleteRegisterCard = async (readerId) => {
    const response = await api.delete(`/RegisterCards/${readerId}`);
    return response.data;
};
