
import { useEffect, useMemo, useState } from 'react';
import {
    getReaders,
    createReader,
    updateReader,
    deleteReader
} from '../services/readerService';
import ReaderFormModal from '../components/ReaderFormModal';

function Readers() {
    const [readers, setReaders] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Trạng thái form thêm / sửa
    const [showModal, setShowModal] = useState(false);
    const [selectedReader, setSelectedReader] = useState(null);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    // Lấy danh sách độc giả
    const loadReaders = async () => {
        setLoading(true);
        setError('');

        try {
            const data = await getReaders();
            setReaders(data);
        } catch (err) {
            if (err.response?.status === 401) {
                setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else if (err.response?.status === 403) {
                setError('Bạn không có quyền truy cập danh sách độc giả.');
            } else {
                setError('Không thể tải danh sách độc giả. Vui lòng kiểm tra kết nối API.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReaders();
    }, []);

    // Tìm kiếm độc giả
    const filteredReaders = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();

        if (!keyword) return readers;

        return readers.filter((reader) =>
            [
                reader.readerId,
                reader.fullnames,
                reader.gender,
                reader.address,
                reader.phone,
                reader.email
            ].some((value) =>
                String(value ?? '').toLowerCase().includes(keyword)
            )
        );
    }, [readers, searchTerm]);

    // Thống kê giới tính
    const maleCount = useMemo(() => {
        return readers.filter((reader =>
            String(reader.gender ?? '').trim().toLowerCase() === 'nam'
        )).length;
    }, [readers]);

    const femaleCount = useMemo(() => {
        return readers.filter((reader =>
            String(reader.gender ?? '').trim().toLowerCase() === 'nữ'
        )).length;
    }, readers);

    // Định dạng ngày sinh
    const formatBirthday = (birthday) => {
        if (!birthday) return '—';

        const date = new Date(birthday);

        if (Number.isNaN(date.getTime())) return '—';

        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            timeZone: 'UTC'
        });
    };

    // Mở form thêm
    const handleAdd = () => {
        setSelectedReader(null);
        setError('');
        setSuccess('');
        setShowModal(true);
    };

    // Mở form sửa
    const handleEdit = (reader) => {
        setSelectedReader(reader);
        setError('');
        setSuccess('');
        setShowModal(true);
    };

    // Đóng form
    const handleCloseModal = () => {
        if (saving) return;
        setShowModal(false);
        setSelectedReader(null);
    };

    // Thêm / cập nhật độc giả
    const handleSubmitReader = async (readerData) => {
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            if (selectedReader) {
                await updateReader(selectedReader.readerId, readerData);
                setSuccess('Cập nhật thông tin độc giả thành công!');
            } else {
                await createReader(readerData);
                setSuccess('Thêm độc giả mới thành công!');
            }

            setShowModal(false);
            setSelectedReader(null);
            await loadReaders();
        } catch (err) {
            const status = err.response?.status;

            if (status === 409) {
                setError('Mã độc giả đã tồn tại. Vui lòng kiểm tra lại.');
            } else if (status === 400) {
                setError('Dữ liệu độc giả không hợp lệ. Vui lòng kiểm tra lại.');
            } else if (status === 401) {
                setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else if (status === 403) {
                setError('Bạn không có quyền thực hiện thao tác này.');
            } else if (status === 404) {
                setError('Không tìm thấy độc giả cần cập nhật.');
            } else {
                setError(selectedReader
                    ? 'Đã xảy ra lỗi khi cập nhật độc giả.'
                    : 'Đã xảy ra lỗi khi thêm độc giả.'
                );
            }
        } finally {
            setSaving(false);
        }
    };

    // Xóa độc giả
    const handleDelete = async (reader) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa độc giả "${reader.fullnames}" (Mã: ${reader.readerId}) không?\n\nThao tác này không thể hoàn tác.`
        );

        if (!confirmed) return;

        setDeletingId(reader.readerId);
        setError('');
        setSuccess('');

        try {
            await deleteReader(reader.readerId);
            setSuccess(`Đã xóa độc giả "${reader.fullnames}" thành công.`);
            await loadReaders();
        } catch (err) {
            const status = err.response?.status;
            const serverMessage = err.response?.data?.message;

            if (status === 409) {
                setError(serverMessage || 'Không thể xóa độc giả vì đang có dữ liệu liên quan (thẻ độc giả hoặc lịch sử mượn sách).');
            } else if (status === 404) {
                setError('Không tìm thấy độc giả cần xóa.');
                await loadReaders();
            } else if (status === 401) {
                setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else if (status === 403) {
                setError('Bạn không có quyền xóa độc giả.');
            } else {
                setError('Đã xảy ra lỗi khi xóa độc giả. Vui lòng thử lại.');
            }
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="container-fluid py-4">

            {/* Tiêu đề */}
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
                <div>
                    <h2 className="fw-bold mb-1">Quản lý độc giả</h2>
                    <p className="text-secondary mb-0">
                        Quản lý thông tin độc giả của thư viện
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-secondary"
                        onClick={loadReaders}
                        disabled={loading || saving || deletingId !== null}
                    >
                        <span className="me-1">↻</span> Làm mới
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={handleAdd}
                        disabled={saving || deletingId !== null}
                    >
                        <span className="me-1">＋</span> Thêm độc giả
                    </button>
                </div>
            </div>

            {/* Thông báo thành công */}
            {success && (
                <div className="alert alert-success alert-dismissible fade show" role="alert">
                    {success}
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setSuccess('')}
                        aria-label="Đóng"
                    />
                </div>
            )}

            {/* Thông báo lỗi */}
            {error && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                    {error}
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setError('')}
                        aria-label="Đóng"
                    />
                </div>
            )}

            {/* Thống kê */}
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center">
                            <div
                                className="rounded-3 bg-primary bg-opacity-10 p-3 me-3"
                                style={{ fontSize: '26px' }}
                            >
                                👥
                            </div>
                            <div>
                                <div className="text-secondary small">Tổng độc giả</div>
                                <h3 className="fw-bold mb-0">
                                    {loading ? '...' : readers.length.toLocaleString('vi-VN')}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center">
                            <div
                                className="rounded-3 bg-info bg-opacity-10 p-3 me-3"
                                style={{ fontSize: '26px' }}
                            >
                                👨
                            </div>
                            <div>
                                <div className="text-secondary small">Nam</div>
                                <h3 className="fw-bold mb-0">
                                    {loading ? '...' : maleCount.toLocaleString('vi-VN')}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center">
                            <div
                                className="rounded-3 bg-danger bg-opacity-10 p-3 me-3"
                                style={{ fontSize: '26px' }}
                            >
                                👩
                            </div>
                            <div>
                                <div className="text-secondary small">Nữ</div>
                                <h3 className="fw-bold mb-0">
                                    {loading ? '...' : femaleCount.toLocaleString('vi-VN')}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Danh sách độc giả */}
            <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-0 pt-3">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <h5 className="fw-bold mb-0">Danh sách độc giả</h5>

                        <div className="input-group" style={{ maxWidth: '350px' }}>
                            <span className="input-group-text bg-white">🔎</span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Tìm mã, tên, SĐT, email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            {searchTerm && (
                                <button
                                    className="btn btn-outline-secondary"
                                    type="button"
                                    onClick={() => setSearchTerm('')}
                                >
                                    Xóa
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th className="text-nowrap">Mã độc giả</th>
                                    <th>Họ và tên</th>
                                    <th>Giới tính</th>
                                    <th className="text-nowrap">Ngày sinh</th>
                                    <th>Địa chỉ</th>
                                    <th>Số điện thoại</th>
                                    <th>Email</th>
                                    <th className="text-center text-nowrap">Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="8" className="text-center py-5">
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="visually-hidden">Đang tải...</span>
                                            </div>
                                            <div className="mt-2 text-secondary">
                                                Đang tải danh sách độc giả...
                                            </div>
                                        </td>
                                    </tr>
                                ) : error && readers.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center text-danger py-5">
                                            {error}
                                        </td>
                                    </tr>
                                ) : filteredReaders.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center text-secondary py-5">
                                            {searchTerm
                                                ? 'Không tìm thấy độc giả phù hợp.'
                                                : 'Chưa có dữ liệu độc giả.'}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredReaders.map((reader) => (
                                        <tr key={reader.readerId}>
                                            <td className="fw-semibold text-nowrap">
                                                {reader.readerId}
                                            </td>
                                            <td>{reader.fullnames}</td>
                                            <td>
                                                <span className={`badge ${
                                                    String(reader.gender ?? '').toLowerCase() === 'nam'
                                                        ? 'bg-primary'
                                                        : String(reader.gender ?? '').toLowerCase() === 'nữ'
                                                            ? 'bg-danger'
                                                            : 'bg-secondary'
                                                }`}>
                                                    {reader.gender || '—'}
                                                </span>
                                            </td>
                                            <td className="text-nowrap">
                                                {formatBirthday(reader.birthdayR)}
                                            </td>
                                            <td>{reader.address || '—'}</td>
                                            <td className="text-nowrap">
                                                {reader.phone || '—'}
                                            </td>
                                            <td>{reader.email || '—'}</td>
                                            <td>
                                                <div className="d-flex justify-content-center gap-1">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary"
                                                        title="Sửa thông tin độc giả"
                                                        onClick={() => handleEdit(reader)}
                                                        disabled={saving || deletingId !== null}
                                                    >
                                                        ✏️
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        title="Xóa độc giả"
                                                        onClick={() => handleDelete(reader)}
                                                        disabled={saving || deletingId !== null}
                                                    >
                                                        {deletingId === reader.readerId ? (
                                                            <span className="spinner-border spinner-border-sm" role="status" />
                                                        ) : '🗑️'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer */}
                {!loading && readers.length > 0 && (
                    <div className="card-footer bg-white text-secondary small d-flex justify-content-between flex-wrap gap-2">
                        <span>
                            Hiển thị {filteredReaders.length} / {readers.length} độc giả
                        </span>
                    </div>
                )}
            </div>

            {/* Modal Thêm / Sửa */}
            <ReaderFormModal
                show={showModal}
                reader={selectedReader}
                onClose={handleCloseModal}
                onSubmit={handleSubmitReader}
            />

            {/* Overlay khi đang lưu */}
            {saving && (
                <div
                    className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
                    style={{
                        backgroundColor: 'rgba(255,255,255,0.5)',
                        zIndex: 1100
                    }}
                >
                    <div className="bg-white shadow rounded-3 p-4 text-center">
                        <div className="spinner-border text-primary mb-3" role="status">
                            <span className="visually-hidden">Đang xử lý...</span>
                        </div>
                        <div className="fw-semibold">
                            {selectedReader
                                ? 'Đang cập nhật độc giả...'
                                : 'Đang thêm độc giả...'}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Readers;
