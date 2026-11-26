
import { useEffect, useMemo, useState } from 'react';
import {
    getBooks,
    createBook,
    updateBook,
    deleteBook
} from '../services/bookService';
import BookFormModal from '../components/BookFormModal';

function Books() {
    const [books, setBooks] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Trạng thái form thêm / sửa
    const [showModal, setShowModal] = useState(false);
    const [selectedBook, setSelectedBook] = useState(null);
    const [saving, setSaving] = useState(false);

    // Theo dõi sách đang xóa
    const [deletingId, setDeletingId] = useState(null);

    // Lấy danh sách sách từ API
    const loadBooks = async () => {
        setLoading(true);
        setError('');

        try {
            const data = await getBooks();
            setBooks(data);
        } catch (err) {
            if (err.response?.status === 401) {
                setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else if (err.response?.status === 403) {
                setError('Bạn không có quyền truy cập danh sách sách.');
            } else {
                setError('Không thể tải danh sách sách. Vui lòng kiểm tra kết nối API.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBooks();
    }, []);

    // Tìm kiếm sách
    const filteredBooks = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();

        if (!keyword) return books;

        return books.filter((book) =>
            [
                book.bookId,
                book.nameB,
                book.category,
                book.author,
                book.producer
            ].some((value =>
                String(value ?? '').toLowerCase().includes(keyword)
            ))
        );
    }, [books, searchTerm]);

    // Tổng số bản sách
    const totalCopies = useMemo(() => {
        return books.reduce((total, book) => total + (Number(book.amount) || 0), 0);
    }, [books]);

    // Định dạng tiền tệ
    const formatPrice = (price) => {
        return Number(price || 0).toLocaleString('vi-VN') + ' ₫';
    };

    // Mở form thêm sách
    const handleAdd = () => {
        setSelectedBook(null);
        setError('');
        setSuccess('');
        setShowModal(true);
    };

    // Mở form sửa sách
    const handleEdit = (book) => {
        setSelectedBook(book);
        setError('');
        setSuccess('');
        setShowModal(true);
    };

    // Đóng form
    const handleCloseModal = () => {
        if (saving) return;
        setShowModal(false);
        setSelectedBook(null);
    };

    // Thêm hoặc cập nhật sách
    const handleSubmitBook = async (bookData) => {
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            if (selectedBook) {
                await updateBook(selectedBook.bookId, bookData);
                setSuccess('Cập nhật thông tin sách thành công!');
            } else {
                await createBook(bookData);
                setSuccess('Thêm sách mới thành công!');
            }

            setShowModal(false);
            setSelectedBook(null);
            await loadBooks();
        } catch (err) {
            const status = err.response?.status;

            if (status === 409) {
                setError(selectedBook
                    ? 'Không thể cập nhật sách do dữ liệu bị trùng hoặc xung đột.'
                    : 'Mã sách đã tồn tại. Vui lòng sử dụng mã sách khác.'
                );
            } else if (status === 400) {
                setError('Dữ liệu sách không hợp lệ. Vui lòng kiểm tra lại.');
            } else if (status === 401) {
                setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else if (status === 403) {
                setError('Bạn không có quyền thực hiện thao tác này.');
            } else {
                setError(selectedBook
                    ? 'Đã xảy ra lỗi khi cập nhật sách.'
                    : 'Đã xảy ra lỗi khi thêm sách.'
                );
            }
        } finally {
            setSaving(false);
        }
    };

    // Xóa sách
    const handleDelete = async (book) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa sách "${book.nameB}" (Mã: ${book.bookId}) không?\n\nThao tác này không thể hoàn tác.`
        );

        if (!confirmed) return;

        setDeletingId(book.bookId);
        setError('');
        setSuccess('');

        try {
            await deleteBook(book.bookId);
            setSuccess(`Đã xóa sách "${book.nameB}" thành công.`);
            await loadBooks();
        } catch (err) {
            const status = err.response?.status;

            if (status === 409) {
                setError(`Không thể xóa "${book.nameB}" vì sách đang có dữ liệu mượn.`);
            } else if (status === 404) {
                setError('Không tìm thấy sách cần xóa. Danh sách sẽ được cập nhật.');
                await loadBooks();
            } else if (status === 401) {
                setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else if (status === 403) {
                setError('Bạn không có quyền xóa sách.');
            } else {
                setError('Đã xảy ra lỗi khi xóa sách. Vui lòng thử lại.');
            }
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="container-fluid py-4">

            {/* Tiêu đề trang */}
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
                <div>
                    <h2 className="fw-bold mb-1">Quản lý sách</h2>
                    <p className="text-secondary mb-0">
                        Quản lý thông tin và số lượng sách trong thư viện
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-secondary"
                        onClick={loadBooks}
                        disabled={loading || saving || deletingId !== null}
                    >
                        <span className="me-1">↻</span> Làm mới
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={handleAdd}
                        disabled={saving || deletingId !== null}
                    >
                        <span className="me-1">＋</span> Thêm sách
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
                <div className="col-md-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center">
                            <div
                                className="rounded-3 bg-primary bg-opacity-10 p-3 me-3"
                                style={{ fontSize: '26px' }}
                            >
                                📚
                            </div>
                            <div>
                                <div className="text-secondary small">Tổng đầu sách</div>
                                <h3 className="fw-bold mb-0">
                                    {loading ? '...' : books.length.toLocaleString('vi-VN')}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center">
                            <div
                                className="rounded-3 bg-success bg-opacity-10 p-3 me-3"
                                style={{ fontSize: '26px' }}
                            >
                                📦
                            </div>
                            <div>
                                <div className="text-secondary small">Tổng số bản sách</div>
                                <h3 className="fw-bold mb-0">
                                    {loading ? '...' : totalCopies.toLocaleString('vi-VN')}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Danh sách sách */}
            <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-0 pt-3">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <h5 className="fw-bold mb-0">Danh sách sách</h5>

                        <div className="input-group" style={{ maxWidth: '350px' }}>
                            <span className="input-group-text bg-white">🔎</span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Tìm mã sách, tên sách, tác giả..."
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
                                    <th className="text-nowrap">Mã sách</th>
                                    <th>Tên sách</th>
                                    <th>Thể loại</th>
                                    <th>Tác giả</th>
                                    <th>Nhà sản xuất</th>
                                    <th className="text-end text-nowrap">Giá</th>
                                    <th className="text-center">SL</th>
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
                                                Đang tải danh sách sách...
                                            </div>
                                        </td>
                                    </tr>
                                ) : error && books.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center text-danger py-5">
                                            {error}
                                        </td>
                                    </tr>
                                ) : filteredBooks.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center text-secondary py-5">
                                            {searchTerm
                                                ? 'Không tìm thấy sách phù hợp.'
                                                : 'Chưa có dữ liệu sách.'}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredBooks.map((book) => (
                                        <tr key={book.bookId}>
                                            <td className="fw-semibold text-nowrap">
                                                {book.bookId}
                                            </td>
                                            <td>{book.nameB}</td>
                                            <td>{book.category}</td>
                                            <td>{book.author}</td>
                                            <td>{book.producer}</td>
                                            <td className="text-end text-nowrap">
                                                {formatPrice(book.price)}
                                            </td>
                                            <td className="text-center">
                                                <span className={`badge ${
                                                    Number(book.amount) > 0
                                                        ? 'bg-success'
                                                        : 'bg-secondary'
                                                }`}>
                                                    {book.amount}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="d-flex justify-content-center gap-1">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary"
                                                        title="Sửa thông tin sách"
                                                        onClick={() => handleEdit(book)}
                                                        disabled={saving || deletingId !== null}
                                                    >
                                                        ✏️
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        title="Xóa sách"
                                                        onClick={() => handleDelete(book)}
                                                        disabled={saving || deletingId !== null}
                                                    >
                                                        {deletingId === book.bookId ? (
                                                            <span
                                                                className="spinner-border spinner-border-sm"
                                                                role="status"
                                                            />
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

                {/* Footer bảng */}
                {!loading && books.length > 0 && (
                    <div className="card-footer bg-white text-secondary small d-flex justify-content-between flex-wrap gap-2">
                        <span>
                            Hiển thị {filteredBooks.length} / {books.length} đầu sách
                        </span>
                        <span>
                            Tổng số bản sách: {totalCopies.toLocaleString('vi-VN')}
                        </span>
                    </div>
        )}
            </div>

            {/* Modal thêm / sửa */}
            <BookFormModal
                show={showModal}
                book={selectedBook}
                onClose={handleCloseModal}
                onSubmit={handleSubmitBook}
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
                            {selectedBook ? 'Đang cập nhật sách...' : 'Đang thêm sách...'}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Books;
