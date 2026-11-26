
import api from './api';

// Đăng nhập Admin hoặc Employee
export const login = async (accountType, accountId, password) => {
    const response = await api.post('/Auth/login', {
        accountType,
        accountId,
        password
    });

    const data = response.data;

    // Lưu JWT Token
    localStorage.setItem('token', data.token);

    // Lưu thông tin tài khoản
    localStorage.setItem(
        'account',
        JSON.stringify({
            accountId: data.accountId,
            accountType: data.accountType,
            expiresAt: data.expiresAt
        })
    );

    return data;
};

// Lấy thông tin tài khoản đang đăng nhập
export const getCurrentAccount = () => {
    const account = localStorage.getItem('account');

    return account ? JSON.parse(account) : null;
};

// Đăng xuất
export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('account');
};
