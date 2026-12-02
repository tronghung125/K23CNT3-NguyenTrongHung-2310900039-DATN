
import { useEffect, useMemo, useState } from 'react';
import {
    getEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee
} from '../services/employeeService';

function Employees() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState('');

    const emptyForm = {
        employeeId: '',
        fullnameE: '',
        gender: 'Nam',
        birthdayE: '',
        address: '',
        phone: '',
        email: ''
    };

    const [form, setForm] = useState(emptyForm);

    const loadEmployees = async () => {
        try {
            setLoading(true);
            const data = await getEmployees();
            setEmployees(data);
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Không thể tải danh sách nhân viên.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEmployees();
    }, []);

    const filteredEmployees = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return employees;

        return employees.filter((employee) =>
            [
                employee.employeeId,
                employee.fullnameE,
                employee.phone,
                employee.email
            ].some(value =>
                String(value || '').toLowerCase().includes(keyword)
            )
        );
    }, [employees, search]);

    const formatDate = (date) => {
        if (!date) return '—';

        return new Date(`${date.slice(0, 10)}T00:00:00`)
            .toLocaleDateString('vi-VN');
    };

    const openCreateModal = () => {
        setEditing(null);
        setForm({ ...emptyForm });
        setError('');
        setShowModal(true);
    };

    const openEditModal = (employee) => {
        setEditing(employee);
        setForm({
            employeeId: employee.employeeId || '',
            fullnameE: employee.fullnameE || '',
            gender: employee.gender || 'Nam',
            birthdayE: employee.birthdayE?.slice(0, 10) || '',
            address: employee.address || '',
            phone: employee.phone || '',
            email: employee.email || ''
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

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (!form.fullnameE.trim()) {
            setError('Vui lòng nhập họ tên nhân viên.');
            return;
        }

        if (!editing && !form.employeeId.trim()) {
            setError('Vui lòng nhập mã nhân viên.');
            return;
        }

        if (form.phone && !/^[0-9+\s.-]{8,15}$/.test(form.phone)) {
            setError('Số điện thoại không hợp lệ.');
            return;
        }

        try {
            setSaving(true);

            const employeeData = {
                employeeId: form.employeeId.trim(),
                fullnameE: form.fullnameE.trim(),
                gender: form.gender,
                birthdayE: form.birthdayE,
                address: form.address.trim() || null,
                phone: form.phone.trim() || null,
                email: form.email.trim() || null
            };

            if (editing) {
                await updateEmployee(editing.employeeId, employeeData);
                alert('Cập nhật nhân viên thành công!');
            } else {
                await createEmployee(employeeData);
                alert('Thêm nhân viên thành công!');
            }

            setShowModal(false);
            await loadEmployees();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.title ||
                'Không thể lưu thông tin nhân viên. Vui lòng kiểm tra dữ liệu.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (employee) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa nhân viên "${employee.fullnameE}" (${employee.employeeId})?`
        );

        if (!confirmed) return;

        try {
            await deleteEmployee(employee.employeeId);
            alert('Xóa nhân viên thành công!');
            await loadEmployees();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                err.response?.data?.title ||
                'Không thể xóa nhân viên này.'
            );
        }
    };

    return (
        <div className="container-fluid py-3">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h3 className="fw-bold mb-1">Quản lý nhân viên</h3>
                    <p className="text-muted mb-0">
                        Quản lý thông tin nhân viên thư viện
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-secondary"
                        onClick={loadEmployees}
                        disabled={loading}
                    >
                        ↻ Làm mới
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={openCreateModal}
                    >
                        ＋ Thêm nhân viên
                    </button>
                </div>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted mb-1">Tổng nhân viên</p>
                                <h4 className="fw-bold mb-0">
                                    {employees.length}
                                </h4>
                            </div>
                            <div className="fs-1">👨‍💼</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
                        <h5 className="fw-bold mb-0">Danh sách nhân viên</h5>

                        <div className="input-group" style={{ maxWidth: 360 }}>
                            <span className="input-group-text">🔎</span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Tìm mã, họ tên, số điện thoại..."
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
                                        <th>Giới tính</th>
                                        <th>Ngày sinh</th>
                                        <th>Địa chỉ</th>
                                        <th>Số điện thoại</th>
                                        <th>Email</th>
                                        <th className="text-center">Thao tác</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredEmployees.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="8"
                                                className="text-center text-muted py-4"
                                            >
                                                Không tìm thấy nhân viên.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredEmployees.map(employee => (
                                            <tr key={employee.employeeId}>
                                                <td className="fw-semibold">
                                                    {employee.employeeId}
                                                </td>
                                                <td>{employee.fullnameE}</td>
                                                <td>{employee.gender}</td>
                                                <td>{formatDate(employee.birthdayE)}</td>
                                                <td>{employee.address || '—'}</td>
                                                <td>{employee.phone || '—'}</td>
                                                <td>{employee.email || '—'}</td>
                                                <td>
                                                    <div className="d-flex justify-content-center gap-1">
                                                        <button
                                                            className="btn btn-sm btn-outline-primary"
                                                            title="Chỉnh sửa"
                                                            onClick={() => openEditModal(employee)}
                                                        >
                                                            ✏️
                                                        </button>

                                                        <button
                                                            className="btn btn-sm btn-outline-danger"
                                                            title="Xóa"
                                                            onClick={() => handleDelete(employee)}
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
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content border-0 shadow">
                            <form onSubmit={handleSubmit}>
                                <div className="modal-header">
                                    <h5 className="modal-title fw-bold">
                                        {editing ? 'Cập nhật nhân viên' : 'Thêm nhân viên'}
                                    </h5>

                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={() => setShowModal(false)}
                                        disabled={saving}
                                    />
                                </div>

                                <div className="modal-body">
                                    {error && (
                                        <div className="alert alert-danger py-2">
                                            {error}
                                        </div>
                                    )}

                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                Mã nhân viên
                                            </label>
                                            <input
                                                className="form-control"
                                                name="employeeId"
                                                value={form.employeeId}
                                                onChange={handleChange}
                                                disabled={Boolean(editing)}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                Họ và tên
                                            </label>
                                            <input
                                                className="form-control"
                                                name="fullnameE"
                                                value={form.fullnameE}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                Giới tính
                                            </label>
                                            <select
                                                className="form-select"
                                                name="gender"
                                                value={form.gender}
                                                onChange={handleChange}
                                                required
                                            >
                                                <option value="Nam">Nam</option>
                                                <option value="Nữ">Nữ</option>
                                                <option value="Khác">Khác</option>
                                            </select>
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                Ngày sinh
                                            </label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                name="birthdayE"
                                                value={form.birthdayE}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                Số điện thoại
                                            </label>
                                            <input
                                                className="form-control"
                                                name="phone"
                                                value={form.phone}
                                                onChange={handleChange}
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                Email
                                            </label>
                                            <input
                                                type="email"
                                                className="form-control"
                                                name="email"
                                                value={form.email}
                                                onChange={handleChange}
                                            />
                                        </div>

                                        <div className="col-12">
                                            <label className="form-label fw-semibold">
                                                Địa chỉ
                                            </label>
                                            <input
                                                className="form-control"
                                                name="address"
                                                value={form.address}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setShowModal(false)}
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

export default Employees;
