
import api from './api';

// Lấy danh sách tài khoản nhân viên
export const getEmployeeAccounts = async () => {
    const response = await api.get('/EmployeeAccounts');
    return response.data;
};

// Lấy tài khoản theo mã nhân viên
export const getEmployeeAccountById = async (id) => {
    const response = await api.get(`/EmployeeAccounts/${id}`);
    return response.data;
};

// Tạo tài khoản nhân viên
export const createEmployeeAccount = async (accountData) => {
    const response = await api.post('/EmployeeAccounts', accountData);
    return response.data;
};

// Cập nhật trạng thái hoặc mật khẩu
export const updateEmployeeAccount = async (id, accountData) => {
    const response = await api.put(`/EmployeeAccounts/${id}`, accountData);
    return response.data;
};

// Xóa tài khoản nhân viên
export const deleteEmployeeAccount = async (id) => {
    const response = await api.delete(`/EmployeeAccounts/${id}`);
    return response.data;
};
