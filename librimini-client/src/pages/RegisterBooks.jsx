
import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';

function RegisterBooks() {
    const [registerBooks, setRegisterBooks] = useState([]);
    const [readers, setReaders] = useState([]);
    const [books, setBooks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({
        readerId: '',
        bookId: '',
        amountBook: 1,
        borrowDate: new Date().toISOString().slice(0, 10),
        appointDate: '',
    });

    const [error, setError] = useState('');

    const loadData = async () => {
        try {
            setLoading(true);

            const [registerResponse, readerResponse, bookResponse] =
                await Promise.all([
                    api.get('/Registerbooks'),
                    api.get('/Readers'),
                    api.get('/Books'),
                ]);

            setRegisterBooks(registerResponse.data);
            setReaders(readerResponse.data);
            setBooks(bookResponse.data);
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Không thể tải dữ liệu mượn/trả sách.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const getReaderName = (readerId) => {
        const reader = readers.find(
            (item) => item.readerId === readerId
        );

        return reader?.fullnames || readerId;
    };

    const getBookName = (bookId) => {
        const book = books.find(
            (item) => item.bookId === bookId
        );

        return book?.nameB || bookId;
    };

    const formatDate = (date) => {
        if (!date) return '—';

        return new Date(`${date}T00:00:00`).toLocaleDateString('vi-VN');
    };

    const formatMoney = (money) => {
        return Number(money || 0).toLocaleString('vi-VN') + ' đ';
    };

    const isReturned = (item) => Boolean(item.payDate);

    const filteredBooks = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return registerBooks;

        return registerBooks.filter((item) => {
            const readerName = getReaderName(item.readerId).toLowerCase();
            const bookName = getBookName(item.bookId).toLowerCase();

            return (
                String(item.readerId).toLowerCase().includes(keyword) ||
                readerName.includes(keyword) ||
                String(item.bookId).toLowerCase().includes(keyword) ||
                bookName.includes(keyword)
            );
        });
    }, [registerBooks, readers, books, search]);

    const totalBorrowing = registerBooks.filter(
        (item) => !isReturned(item)
    ).length;

    const totalReturned = registerBooks.filter(
        (item) => isReturned(item)
    ).length;

    const totalFine = registerBooks.reduce(
        (sum, item) => sum + Number(item.payMoney || 0),
        0
    );

    const openCreateModal = () => {
        setEditing(null);
        setError('');

        setForm({
            readerId: '',
            bookId: '',
            amountBook: 1,
            borrowDate: new Date().toISOString().slice(0, 10),
            appointDate: '',
        });

        setShowModal(true);
    };

    const openEditModal = (item) => {
        setEditing(item);
        setError('');

        setForm({
            readerId: item.readerId,
            bookId: item.bookId,
            amountBook: item.amountBook,
            borrowDate: item.borrowDate?.slice(0, 10) || '',
            appointDate: item.appointDate?.slice(0, 10) || '',
        });

        setShowModal(true);
    };

    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditing(null);
        setError('');
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: name === 'amountBook' ? Number(value) : value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (!form.readerId || !form.bookId) {
            setError('Vui lòng chọn độc giả và sách.');
            return;
        }

        if (!Number.isInteger(Number(form.amountBook)) || form.amountBook <= 0) {
            setError('Số lượng mượn phải là số nguyên lớn hơn 0.');
            return;
        }

        if (!form.borrowDate || !form.appointDate) {
            setError('Vui lòng nhập ngày mượn và ngày hẹn trả.');
            return;
        }

        if (form.appointDate < form.borrowDate) {
            setError('Ngày hẹn trả không được trước ngày mượn.');
            return;
        }

        try {
            setSaving(true);

            if (editing) {
                await api.put(
                    `/Registerbooks/${editing.readerId}/${editing.bookId}`,
                    {
                        amountBook: Number(form.amountBook),
                        borrowDate: form.borrowDate,
                        appointDate: form.appointDate,
                        payDate: null,
                        giveBookBack: 'Chưa trả',
                        payMoney: 0,
                    }
                );
            } else {
                await api.post('/Registerbooks', {
                    readerId: form.readerId,
                    bookId: form.bookId,
                    amountBook: Number(form.amountBook),
                    borrowDate: form.borrowDate,
                    appointDate: form.appointDate,
                });
            }

            setShowModal(false);
            await loadData();

            alert(editing
                ? 'Cập nhật phiếu mượn thành công!'
                : 'Tạo phiếu mượn thành công!'
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data ||
                'Có lỗi xảy ra. Vui lòng kiểm tra lại thông tin.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleReturn = async (item) => {
        const confirmed = window.confirm(
            `Xác nhận độc giả ${getReaderName(item.readerId)} trả sách "${getBookName(item.bookId)}"?`
        );

        if (!confirmed) return;

        try {
            const today = new Date().toISOString().slice(0, 10);

            await api.put(
                `/Registerbooks/${item.readerId}/${item.bookId}`,
                {
                    amountBook: item.amountBook,
                    borrowDate: item.borrowDate?.slice(0, 10),
                    appointDate: item.appointDate?.slice(0, 10),
                    payDate: today,
                    giveBookBack: 'Đã trả',
                    payMoney: 0,
                }
            );

            await loadData();
            alert('Xác nhận trả sách thành công!');
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Không thể xác nhận trả sách.'
            );
        }
    };

    const handleDelete = async (item) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa phiếu mượn sách "${getBookName(item.bookId)}" của độc giả "${getReaderName(item.readerId)}"?`
        );

        if (!confirmed) return;

        try {
            await api.delete(
                `/Registerbooks/${item.readerId}/${item.bookId}`
            );

            await loadData();
            alert('Xóa phiếu mượn thành công!');
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Không thể xóa phiếu mượn.'
            );
        }
    };

    return (
        <div className="container-fluid py-3">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h3 className="fw-bold mb-1">Quản lý mượn/trả sách</h3>
                    <p className="text-muted mb-0">
                        Theo dõi các phiếu mượn và tình trạng trả sách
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
                    >
                        ＋ Tạo phiếu mượn
                    </button>
                </div>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted mb-1">Tổng phiếu mượn</p>
                                <h4 className="fw-bold mb-0">{registerBooks.length}</h4>
                            </div>
                            <div className="fs-1">📚</div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted mb-1">Đang mượn</p>
                                <h4 className="fw-bold text-warning mb-0">
                                    {totalBorrowing}
                                </h4>
                            </div>
                            <div className="fs-1">📖</div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex justify-content-between align-items-center">
                            <div>
                                <p className="text-muted mb-1">Đã trả</p>
                                <h4 className="fw-bold text-success mb-0">
                                    {totalReturned}
                                </h4>
                            </div>
                            <div className="fs-1">✅</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
                        <h5 className="fw-bold mb-0">Danh sách phiếu mượn</h5>

                        <div className="input-group" style={{ maxWidth: 360 }}>
                            <span className="input-group-text">🔎</span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Tìm mã độc giả, tên độc giả, sách..."
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                            />
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" />
                            <p className="text-muted mt-2 mb-0">Đang tải dữ liệu...</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Độc giả</th>
                                        <th>Sách</th>
                                        <th className="text-center">Số lượng</th>
                                        <th>Ngày mượn</th>
                                        <th>Hẹn trả</th>
                                        <th>Ngày trả</th>
                                        <th>Tiền phạt</th>
                                        <th>Trạng thái</th>
                                        <th className="text-center">Thao tác</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredBooks.length === 0 ? (
                                        <tr>
                                            <td colSpan="9" className="text-center text-muted py-4">
                                                Không tìm thấy phiếu mượn nào.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredBooks.map((item) => (
                                            <tr key={`${item.readerId}-${item.bookId}`}>
                                                <td>
                                                    <div className="fw-semibold">
                                                        {getReaderName(item.readerId)}
                                                    </div>
                                                    <small className="text-muted">
                                                        {item.readerId}
                                                    </small>
                                                </td>

                                                <td>
                                                    <div className="fw-semibold">
                                                        {getBookName(item.bookId)}
                                                    </div>
                                                    <small className="text-muted">
                                                        {item.bookId}
                                                    </small>
                                                </td>

                                                <td className="text-center">
                                                    {item.amountBook}
                                                </td>

                                                <td>{formatDate(item.borrowDate)}</td>
                                                <td>{formatDate(item.appointDate)}</td>
                                                <td>{formatDate(item.payDate)}</td>

                                                <td className="text-danger fw-semibold">
                                                    {formatMoney(item.payMoney)}
                                                </td>

                                                <td>
                                                    {isReturned(item) ? (
                                                        <span className="badge bg-success">
                                                            Đã trả
                                                        </span>
                                                    ) : (
                                                        <span className="badge bg-warning text-dark">
                                                            Đang mượn
                                                        </span>
                                                    )}
                                                </td>

                                                <td>
                                                    <div className="d-flex justify-content-center gap-1">
                                                        {!isReturned(item) && (
                                                            <>
                                                                <button
                                                                    className="btn btn-sm btn-outline-primary"
                                                                    title="Chỉnh sửa"
                                                                    onClick={() => openEditModal(item)}
                                                                >
                                                                    ✏️
                                                                </button>

                                                                <button
                                                                    className="btn btn-sm btn-outline-success"
                                                                    title="Xác nhận trả sách"
                                                                    onClick={() => handleReturn(item)}
                                                                >
                                                                    ↩️
                                                                </button>
                                                            </>
                                                        )}

                                                        <button
                                                            className="btn btn-sm btn-outline-danger"
                                                            title="Xóa phiếu"
                                                            onClick={() => handleDelete(item)}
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

                    <div className="text-end text-muted small mt-2">
                        Tổng tiền phạt ghi nhận: {formatMoney(totalFine)}
                    </div>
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
                                        {editing ? 'Cập nhật phiếu mượn' : 'Tạo phiếu mượn'}
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={closeModal}
                                    />
                                </div>

                                <div className="modal-body">
                                    {error && (
                                        <div className="alert alert-danger py-2">
                                            {typeof error === 'string'
                                                ? error
                                                : 'Dữ liệu không hợp lệ.'}
                                        </div>
                                    )}

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Độc giả
                                        </label>
                                        <select
                                            className="form-select"
                                            name="readerId"
                                            value={form.readerId}
                                            onChange={handleChange}
                                            required
                                            disabled={Boolean(editing)}
                                        >
                                            <option value="">-- Chọn độc giả --</option>
                                            {readers.map((reader) => (
                                                <option
                                                    key={reader.readerId}
                                                    value={reader.readerId}
                                                >
                                                    {reader.readerId} - {reader.fullnames}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Sách
                                        </label>
                                        <select
                                            className="form-select"
                                            name="bookId"
                                            value={form.bookId}
                                            onChange={handleChange}
                                            required
                                            disabled={Boolean(editing)}
                                        >
                                            <option value="">-- Chọn sách --</option>
                                            {books.map((book) => (
                                                <option
                                                    key={book.bookId}
                                                    value={book.bookId}
                                                >
                                                    {book.bookId} - {book.nameB} (Còn: {book.amount})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Số lượng mượn
                                        </label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            name="amountBook"
                                            min="1"
                                            value={form.amountBook}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Ngày mượn
                                        </label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            name="borrowDate"
                                            value={form.borrowDate}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Ngày hẹn trả
                                        </label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            name="appointDate"
                                            value={form.appointDate}
                                            min={form.borrowDate}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="alert alert-info mb-0 small">
                                        Tiền phạt trả quá hạn được tính tự động:
                                        <strong> 5.000 đ/cuốn/ngày</strong>.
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

export default RegisterBooks;
