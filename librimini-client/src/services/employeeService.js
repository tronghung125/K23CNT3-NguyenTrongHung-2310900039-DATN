
import api from './api';

// Lấy danh sách nhân viên
export const getEmployees = async () => {
    const response = await api.get('/Employees');
    return response.data;
};

// Lấy nhân viên theo mã
export const getEmployeeById = async (id) => {
    const response = await api.get(`/Employees/${id}`);
    return response.data;
};

// Thêm nhân viên
export const createEmployee = async (employeeData) => {
    const response = await api.post('/Employees', employeeData);
    return response.data;
};

// Cập nhật nhân viên
export const updateEmployee = async (id, employeeData) => {
    const response = await api.put(`/Employees/${id}`, employeeData);
    return response.data;
};

// Xóa nhân viên
export const deleteEmployee = async (id) => {
    const response = await api.delete(`/Employees/${id}`);
    return response.data;
};
