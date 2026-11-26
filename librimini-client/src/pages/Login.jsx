
import { useState } from 'react';
import { login } from '../services/authService';

function Login() {
    const [accountType, setAccountType] = useState('Employee');
    const [accountId, setAccountId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {
            await login(accountType, accountId.trim(), password);

            // Tải lại ứng dụng để App.jsx nhận JWT Token mới
            window.location.reload();
        } catch (err) {
            console.error('Lỗi đăng nhập:', err);

            setError(
                err.response?.data?.message ||
                'Thông tin đăng nhập không chính xác hoặc tài khoản đã bị khóa.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center bg-light">
            <div className="card shadow border-0 rounded-4" style={{ width: '100%', maxWidth: '430px' }}>
                <div className="card-body p-4 p-md-5">

                    <div className="text-center mb-4">
                        <h1 className="fw-bold text-primary">LibriMini</h1>
                        <p className="text-secondary mb-0">
                            Hệ thống quản lý thư viện
                        </p>
                    </div>

                    <h4 className="text-center mb-4">Đăng nhập</h4>

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">
                                Loại tài khoản
                            </label>

                            <select
                                className="form-select"
                                value={accountType}
                                onChange={(e) => setAccountType(e.target.value)}
                            >
                                <option value="Employee">Nhân viên</option>
                                <option value="Admin">Quản trị viên</option>
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">
                                Tên tài khoản
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Nhập mã tài khoản"
                                value={accountId}
                                onChange={(e) => setAccountId(e.target.value)}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">
                                Mật khẩu
                            </label>

                            <input
                                type="password"
                                className="form-control"
                                placeholder="Nhập mật khẩu"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        {error && (
                            <div className="alert alert-danger py-2">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary w-100 py-2"
                            disabled={loading}
                        >
                            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                        </button>
                    </form>

                    <div className="text-center mt-4">
                        <small className="text-secondary">
                            © 2026 LibriMini
                        </small>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default Login;
