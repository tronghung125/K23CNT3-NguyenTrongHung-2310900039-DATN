
import { useEffect, useMemo, useState } from 'react';
import {
    getEmployeeAccounts,
    createEmployeeAccount,
    updateEmployeeAccount,
    deleteEmployeeAccount
} from '../services/employeeAccountService';
import { getEmployees } from '../services/employeeService';

function EmployeeAccounts() {
    const [accounts, setAccounts] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState('');

    const emptyForm = {
        employeeId: '',
        passWordEm: '',
        statusAcount: 'Hoạt động'
    };

    const [form, setForm] = useState(emptyForm);

    const loadData = async () => {
        try {
            setLoading(true);

            const [accountData, employeeData] = await Promise.all([
                getEmployeeAccounts(),
                getEmployees()
            ]);

            setAccounts(accountData);
            setEmployees(employeeData);
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Không thể tải dữ liệu tài khoản nhân viên.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const getEmployeeName = (employeeId) => {
        const employee = employees.find(
            item => item.employeeId === employeeId
        );

        return employee?.fullnameE || 'Không tìm thấy nhân viên';
    };

    const availableEmployees = useMemo(() => {
        return employees.filter(employee =>
            !accounts.some(
                account => account.employeeId === employee.employeeId
            )
        );
    }, [employees, accounts]);

    const filteredAccounts = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return accounts;

        return accounts.filter(account => {
            const employeeName = getEmployeeName(
                account.employeeId
            ).toLowerCase();

            return (
                String(account.employeeId).toLowerCase().includes(keyword) ||
                employeeName.includes(keyword) ||
                String(account.statusAcount).toLowerCase().includes(keyword)
            );
        });
    }, [accounts, employees, search]);

    const activeCount = accounts.filter(
        account => account.statusAcount === 'Hoạt động'
    ).length;

    const lockedCount = accounts.filter(
        account => account.statusAcount === 'Khóa'
    ).length;

    const openCreateModal = () => {
        setEditing(null);
        setForm({ ...emptyForm });
        setError('');
        setShowModal(true);
    };

    const openEditModal = (account) => {
        setEditing(account);
        setForm({
            employeeId: account.employeeId,
            passWordEm: '',
            statusAcount: account.statusAcount
        });
        setError('');
        setShowModal(true);
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditing(null);
        setError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (!editing && !form.employeeId) {
            setError('Vui lòng chọn nhân viên.');
            return;
        }

        if (!editing && form.passWordEm.length < 6) {
            setError('Mật khẩu phải có ít nhất 6 ký tự.');
            return;
        }

        if (editing && form.passWordEm && form.passWordEm.length < 6) {
            setError('Mật khẩu mới phải có ít nhất 6 ký tự.');
            return;
        }

        try {
            setSaving(true);

            if (editing) {
                const updateData = {
                    statusAcount: form.statusAcount,
                    passWordEm: form.passWordEm.trim() || null
                };

                await updateEmployeeAccount(
                    editing.employeeId,
                    updateData
                );

                alert('Cập nhật tài khoản thành công!');
            } else {
                await createEmployeeAccount({
                    employeeId: form.employeeId,
                    passWordEm: form.passWordEm,
                    statusAcount: form.statusAcount
                });

                alert('Tạo tài khoản nhân viên thành công!');
            }

            setShowModal(false);
            setEditing(null);
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.title ||
                'Không thể lưu tài khoản. Vui lòng kiểm tra lại thông tin.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleToggleStatus = async (account) => {
        const newStatus = account.statusAcount === 'Hoạt động'
            ? 'Khóa'
            : 'Hoạt động';

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn ${newStatus === 'Khóa' ? 'khóa' : 'mở khóa'} tài khoản ${account.employeeId}?`
        );

        if (!confirmed) return;

        try {
            await updateEmployeeAccount(account.employeeId, {
                statusAcount: newStatus,
                passWordEm: null
            });

            await loadData();

            alert(
                newStatus === 'Khóa'
                    ? 'Đã khóa tài khoản.'
                    : 'Đã mở khóa tài khoản.'
            );
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Không thể thay đổi trạng thái tài khoản.'
            );
        }
    };

    const handleDelete = async (account) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa tài khoản của nhân viên ${getEmployeeName(account.employeeId)} (${account.employeeId})?`
        );

        if (!confirmed) return;

        try {
            await deleteEmployeeAccount(account.employeeId);
            await loadData();
            alert('Xóa tài khoản thành công!');
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Không thể xóa tài khoản.'
            );
        }
    };

    return (
        <div className="container-fluid py-3">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h3 className="fw-bold mb-1">
                        Quản lý tài khoản nhân viên
                    </h3>
                    <p className="text-muted mb-0">
                        Quản lý đăng nhập và trạng thái tài khoản nhân viên
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-secondary"
                        onClick={loadData}
                        disabled={loading}
                    >
                        ↻ Làm mới
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={openCreateModal}
                        disabled={availableEmployees.length === 0}
                    >
                        ＋ Tạo tài khoản
                    </button>
                </div>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted mb-1">
                                    Tổng tài khoản
                                </p>
                                <h4 className="fw-bold mb-0">
                                    {accounts.length}
                                </h4>
                            </div>
                            <div className="fs-1">👥</div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted mb-1">
                                    Đang hoạt động
                                </p>
                                <h4 className="fw-bold text-success mb-0">
                                    {activeCount}
                                </h4>
                            </div>
                            <div className="fs-1">✅</div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted mb-1">
                                    Đã khóa
                                </p>
                                <h4 className="fw-bold text-danger mb-0">
                                    {lockedCount}
                                </h4>
                            </div>
                            <div className="fs-1">🔒</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
                        <h5 className="fw-bold mb-0">
                            Danh sách tài khoản
                        </h5>

                        <div className="input-group" style={{ maxWidth: 360 }}>
                            <span className="input-group-text">🔎</span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Tìm mã hoặc tên nhân viên..."
                                value={search}
                                onChange={event => setSearch(event.target.value)}
                            />
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" />
                            <p className="text-muted mt-2">
                                Đang tải dữ liệu...
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Mã nhân viên</th>
                                        <th>Họ và tên</th>
                                        <th>Trạng thái</th>
                                        <th className="text-center">
                                            Thao tác
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredAccounts.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="4"
                                                className="text-center text-muted py-4"
                                            >
                                                Không tìm thấy tài khoản nào.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredAccounts.map(account => (
                                            <tr key={account.employeeId}>
                                                <td className="fw-semibold">
                                                    {account.employeeId}
                                                </td>

                                                <td>
                                                    {getEmployeeName(account.employeeId)}
                                                </td>

                                                <td>
                                                    {account.statusAcount === 'Hoạt động' ? (
                                                        <span className="badge bg-success">
                                                            Hoạt động
                                                        </span>
                                                    ) : (
                                                        <span className="badge bg-danger">
                                                            Khóa
                                                        </span>
                                                    )}
                                                </td>

                                                <td>
                                                    <div className="d-flex justify-content-center gap-1 flex-wrap">
                                                        <button
                                                            className="btn btn-sm btn-outline-primary"
                                                            title="Chỉnh sửa và đổi mật khẩu"
                                                            onClick={() => openEditModal(account)}
                                                        >
                                                            ✏️
                                                        </button>

                                                        <button
                                                            className={`btn btn-sm ${account.statusAcount === 'Hoạt động'
                                                                ? 'btn-outline-warning'
                                                                : 'btn-outline-success'
                                                            }`}
                                                            title={account.statusAcount === 'Hoạt động'
                                                                ? 'Khóa tài khoản'
                                                                : 'Mở khóa tài khoản'
                                                            }
                                                            onClick={() => handleToggleStatus(account)}
                                                        >
                                                            {account.statusAcount === 'Hoạt động'
                                                                ? '🔒'
                                                                : '🔓'
                                                            }
                                                        </button>

                                                        <button
                                                            className="btn btn-sm btn-outline-danger"
                                                            title="Xóa tài khoản"
                                                            onClick={() => handleDelete(account)}
                                                        >
                                                            🗑️
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {showModal && (
                <div
                    className="modal d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <form onSubmit={handleSubmit}>
                                <div className="modal-header">
                                    <h5 className="modal-title fw-bold">
                                        {editing
                                            ? 'Cập nhật tài khoản'
                                            : 'Tạo tài khoản nhân viên'
                                        }
                                    </h5>

                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={closeModal}
                                        disabled={saving}
                                    />
                                </div>

                                <div className="modal-body">
                                    {error && (
                                        <div className="alert alert-danger py-2">
                                            {error}
                                        </div>
                                    )}

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Nhân viên
                                        </label>

                                        {editing ? (
                                            <input
                                                className="form-control"
                                                value={`${editing.employeeId} - ${getEmployeeName(editing.employeeId)}`}
                                                disabled
                                            />
                                        ) : (
                                            <select
                                                className="form-select"
                                                name="employeeId"
                                                value={form.employeeId}
                                                onChange={handleChange}
                                                required
                                            >
                                                <option value="">
                                                    -- Chọn nhân viên chưa có tài khoản --
                                                </option>

                                                {availableEmployees.map(employee => (
                                                    <option
                                                        key={employee.employeeId}
                                                        value={employee.employeeId}
                                                    >
                                                        {employee.employeeId} - {employee.fullnameE}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            {editing
                                                ? 'Mật khẩu mới (không bắt buộc)'
                                                : 'Mật khẩu'
                                            }
                                        </label>

                                        <input
                                            type="password"
                                            className="form-control"
                                            name="passWordEm"
                                            value={form.passWordEm}
                                            onChange={handleChange}
                                            minLength={6}
                                            maxLength={255}
                                            required={!editing}
                                            autoComplete="new-password"
                                            placeholder={editing
                                                ? 'Để trống nếu không đổi mật khẩu'
                                                : 'Nhập mật khẩu, tối thiểu 6 ký tự'
                                            }
                                        />

                                        {editing && (
                                            <small className="text-muted">
                                                Chỉ nhập khi Admin muốn đổi mật khẩu.
                                            </small>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Trạng thái tài khoản
                                        </label>

                                        <select
                                            className="form-select"
                                            name="statusAcount"
                                            value={form.statusAcount}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="Hoạt động">
                                                Hoạt động
                                            </option>
                                            <option value="Khóa">
                                                Khóa
                                            </option>
                                        </select>
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={closeModal}
                                        disabled={saving}
                                    >
                                        Hủy
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={saving}
                                    >
                                        {saving ? 'Đang lưu...' : 'Lưu thông tin'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EmployeeAccounts;
