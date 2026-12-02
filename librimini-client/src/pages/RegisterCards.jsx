
import { useEffect, useMemo, useState } from 'react';
import {
    getRegisterCards,
    createRegisterCard,
    updateRegisterCard,
    deleteRegisterCard
} from '../services/registerCardService';
import RegisterCardFormModal from '../components/RegisterCardFormModal';

function RegisterCards() {
    const [registerCards, setRegisterCards] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [selectedCard, setSelectedCard] = useState(null);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    // Lấy danh sách thẻ mượn
    const loadRegisterCards = async () => {
        setLoading(true);
        setError('');

        try {
            const data = await getRegisterCards();
            setRegisterCards(Array.isArray(data) ? data : []);
        } catch (err) {
            if (err.response?.status === 401) {
                setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else if (err.response?.status === 403) {
                setError('Bạn không có quyền truy cập danh sách thẻ mượn.');
            } else {
                setError('Không thể tải danh sách thẻ mượn. Vui lòng kiểm tra kết nối API.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRegisterCards();
    }, []);

    // Tìm kiếm thẻ mượn
    const filteredCards = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();

        if (!keyword) return registerCards;

        return registerCards.filter((card) =>
            [
                card.readerId,
                card.statusCard
            ].some((value) =>
                String(value ?? '').toLowerCase().includes(keyword)
            )
        );
    }, [registerCards, searchTerm]);

    // Thống kê trạng thái thẻ
    const activeCount = useMemo(() => {
        return registerCards.filter(
            (card) =>
                String(card.statusCard ?? '').trim().toLowerCase() === 'hoạt động'
        ).length;
    }, [registerCards]);

    const lockedCount = useMemo(() => {
        return registerCards.filter(
            (card) =>
                String(card.statusCard ?? '').trim().toLowerCase() === 'khóa'
        ).length;
    }, [registerCards]);

    // Hiển thị trạng thái
    const getStatusBadge = (status) => {
        const normalizedStatus = String(status ?? '').trim().toLowerCase();

        if (normalizedStatus === 'hoạt động') {
            return <span className="badge bg-success">Hoạt động</span>;
        }

        if (normalizedStatus === 'khóa') {
            return <span className="badge bg-danger">Khóa</span>;
        }

        if (normalizedStatus === 'hết hạn') {
            return <span className="badge bg-secondary">Hết hạn</span>;
        }

        return (
            <span className="badge bg-secondary">
                {status || 'Chưa xác định'}
            </span>
        );
    };

    // Mở form thêm
    const handleAdd = () => {
        setSelectedCard(null);
        setError('');
        setSuccess('');
        setShowModal(true);
    };

    // Mở form sửa
    const handleEdit = (card) => {
        setSelectedCard(card);
        setError('');
        setSuccess('');
        setShowModal(true);
    };

    // Đóng form
    const handleCloseModal = () => {
        if (saving) return;

        setShowModal(false);
        setSelectedCard(null);
    };

    // Thêm / cập nhật thẻ mượn
    const handleSubmit = async (cardData) => {
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            if (selectedCard) {
                await updateRegisterCard(selectedCard.readerId, cardData);
                setSuccess('Cập nhật thẻ mượn thành công!');
            } else {
                await createRegisterCard(cardData);
                setSuccess('Thêm thẻ mượn mới thành công!');
            }

            setShowModal(false);
            setSelectedCard(null);
            await loadRegisterCards();

            return true;
        } catch (err) {
            const status = err.response?.status;
            const responseData = err.response?.data;

            const serverMessage =
                typeof responseData === 'string'
                    ? responseData
                    : responseData?.message || responseData?.title;

            if (status === 409) {
                setError(serverMessage || 'Độc giả này đã có thẻ mượn.');
            } else if (status === 400) {
                setError(serverMessage || 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.');
            } else if (status === 401) {
                setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else if (status === 403) {
                setError('Bạn không có quyền thực hiện thao tác này.');
            } else if (status === 404) {
                setError('Không tìm thấy thẻ mượn hoặc độc giả cần xử lý.');
            } else {
                setError(selectedCard
                    ? 'Đã xảy ra lỗi khi cập nhật thẻ mượn.'
                    : 'Đã xảy ra lỗi khi thêm thẻ mượn.'
                );
            }

            return false;
        } finally {
            setSaving(false);
        }
    };

    // Xóa thẻ mượn
    const handleDelete = async (card) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa thẻ mượn của độc giả "${card.readerId}" không?\n\nThao tác này không thể hoàn tác.`
        );

        if (!confirmed) return;

        setDeletingId(card.readerId);
        setError('');
        setSuccess('');

        try {
            await deleteRegisterCard(card.readerId);

            setSuccess(`Đã xóa thẻ mượn của độc giả "${card.readerId}" thành công.`);
            await loadRegisterCards();
        } catch (err) {
            const status = err.response?.status;

            if (status === 404) {
                setError('Không tìm thấy thẻ mượn cần xóa.');
                await loadRegisterCards();
            } else if (status === 401) {
                setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else if (status === 403) {
                setError('Bạn không có quyền xóa thẻ mượn.');
            } else {
                setError('Đã xảy ra lỗi khi xóa thẻ mượn. Vui lòng thử lại.');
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
                    <h2 className="fw-bold mb-1">Quản lý thẻ mượn</h2>
                    <p className="text-secondary mb-0">
                        Quản lý thông tin và trạng thái thẻ mượn của độc giả
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-secondary"
                        onClick={loadRegisterCards}
                        disabled={loading || saving || deletingId !== null}
                    >
                        <span className="me-1">↻</span> Làm mới
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={handleAdd}
                        disabled={saving || deletingId !== null}
                    >
                        <span className="me-1">＋</span> Thêm thẻ mượn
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
                                🪪
                            </div>
                            <div>
                                <div className="text-secondary small">Tổng số thẻ</div>
                                <h3 className="fw-bold mb-0">
                                    {loading ? '...' : registerCards.length.toLocaleString('vi-VN')}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center">
                            <div
                                className="rounded-3 bg-success bg-opacity-10 p-3 me-3"
                                style={{ fontSize: '26px' }}
                            >
                                ✅
                            </div>
                            <div>
                                <div className="text-secondary small">Thẻ hoạt động</div>
                                <h3 className="fw-bold text-success mb-0">
                                    {loading ? '...' : activeCount.toLocaleString('vi-VN')}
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
                                🔒
                            </div>
                            <div>
                                <div className="text-secondary small">Thẻ bị khóa</div>
                                <h3 className="fw-bold text-danger mb-0">
                                    {loading ? '...' : lockedCount.toLocaleString('vi-VN')}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Danh sách thẻ mượn */}
            <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-0 pt-3">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <h5 className="fw-bold mb-0">Danh sách thẻ mượn</h5>

                        <div className="input-group" style={{ maxWidth: '350px' }}>
                            <span className="input-group-text bg-white">🔎</span>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Tìm mã độc giả, trạng thái..."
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
                                    <th>Trạng thái thẻ</th>
                                    <th className="text-center text-nowrap">Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="3" className="text-center py-5">
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="visually-hidden">Đang tải...</span>
                                            </div>
                                            <div className="mt-2 text-secondary">
                                                Đang tải danh sách thẻ mượn...
                                            </div>
                                        </td>
                                    </tr>
                                ) : error && registerCards.length === 0 ? (
                                    <tr>
                                        <td colSpan="3" className="text-center text-danger py-5">
                                            {error}
                                        </td>
                                    </tr>
                                ) : filteredCards.length === 0 ? (
                                    <tr>
                                        <td colSpan="3" className="text-center text-secondary py-5">
                                            {searchTerm
                                                ? 'Không tìm thấy thẻ mượn phù hợp.'
                                                : 'Chưa có dữ liệu thẻ mượn.'}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredCards.map((card) => (
                                        <tr key={card.readerId}>
                                            <td className="fw-semibold text-nowrap">
                                                {card.readerId}
                                            </td>

                                            <td>
                                                {getStatusBadge(card.statusCard)}
                                            </td>

                                            <td>
                                                <div className="d-flex justify-content-center gap-1">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary"
                                                        title="Sửa thẻ mượn"
                                                        onClick={() => handleEdit(card)}
                                                        disabled={saving || deletingId !== null}
                                                    >
                                                        ✏️
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        title="Xóa thẻ mượn"
                                                        onClick={() => handleDelete(card)}
                                                        disabled={saving || deletingId !== null}
                                                    >
                                                        {deletingId === card.readerId ? (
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
                {!loading && registerCards.length > 0 && (
                    <div className="card-footer bg-white text-secondary small d-flex justify-content-between flex-wrap gap-2">
                        <span>
                            Hiển thị {filteredCards.length} / {registerCards.length} thẻ mượn
                        </span>
                    </div>
                )}
            </div>

            {/* Modal Thêm / Sửa */}
            <RegisterCardFormModal
                show={showModal}
                registerCard={selectedCard}
                onClose={handleCloseModal}
                onSubmit={handleSubmit}
                saving={saving}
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
                            {selectedCard
                                ? 'Đang cập nhật thẻ mượn...'
                                : 'Đang thêm thẻ mượn...'}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default RegisterCards;
