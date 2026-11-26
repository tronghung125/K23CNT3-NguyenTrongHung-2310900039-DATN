
import { useEffect, useState } from 'react';

function BookFormModal({ show, onClose, onSubmit, book = null }) {
    const isEdit = Boolean(book);

    const [formData, setFormData] = useState({
        bookId: '',
        nameB: '',
        category: '',
        author: '',
        producer: '',
        price: 0,
        amount: 0
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (book) {
            setFormData({
                bookId: book.bookId ?? '',
                nameB: book.nameB ?? '',
                category: book.category ?? '',
                author: book.author ?? '',
                producer: book.producer ?? '',
                price: book.price ?? 0,
                amount: book.amount ?? 0
            });
        } else {
            setFormData({
                bookId: '',
                nameB: '',
                category: '',
                author: '',
                producer: '',
                price: 0,
                amount: 0
            });
        }

        setErrors({});
    }, [book, show]);

    if (!show) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: ''
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.bookId.trim()) {
            newErrors.bookId = 'Vui lòng nhập mã sách.';
        }

        if (!formData.nameB.trim()) {
            newErrors.nameB = 'Vui lòng nhập tên sách.';
        }

        if (!formData.category.trim()) {
            newErrors.category = 'Vui lòng nhập thể loại.';
        }

        if (!formData.author.trim()) {
            newErrors.author = 'Vui lòng nhập tác giả.';
        }

        if (!formData.producer.trim()) {
            newErrors.producer = 'Vui lòng nhập nhà sản xuất.';
        }

        if (formData.price === '' || Number(formData.price) < 0) {
            newErrors.price = 'Giá sách không hợp lệ.';
        }

        if (formData.amount === '' || !Number.isInteger(Number(formData.amount)) || Number(formData.amount) < 0) {
            newErrors.amount = 'Số lượng phải là số nguyên không âm.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        const bookData = {
            bookId: formData.bookId.trim(),
            nameB: formData.nameB.trim(),
            category: formData.category.trim(),
            author: formData.author.trim(),
            producer: formData.producer.trim(),
            price: Number(formData.price),
            amount: Number(formData.amount)
        };

        onSubmit(bookData);
    };

    return (
        <>
            <div
                className="modal show d-block"
                tabIndex="-1"
                role="dialog"
                style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            >
                <div className="modal-dialog modal-dialog-centered modal-lg">
                    <div className="modal-content border-0 shadow">

                        <div className="modal-header">
                            <h5 className="modal-title fw-bold">
                                {isEdit ? '✏️ Cập nhật thông tin sách' : '📚 Thêm sách mới'}
                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                                aria-label="Đóng"
                            />
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="modal-body p-4">
                                <div className="row g-3">

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">
                                            Mã sách <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="bookId"
                                            className={`form-control ${errors.bookId ? 'is-invalid' : ''}`}
                                            value={formData.bookId}
                                            onChange={handleChange}
                                            disabled={isEdit}
                                            placeholder="Nhập mã sách"
                                        />
                                        {errors.bookId && (
                                            <div className="invalid-feedback">{errors.bookId}</div>
                                        )}
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">
                                            Tên sách <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="nameB"
                                            className={`form-control ${errors.nameB ? 'is-invalid' : ''}`}
                                            value={formData.nameB}
                                            onChange={handleChange}
                                            placeholder="Nhập tên sách"
                                        />
                                        {errors.nameB && (
                                            <div className="invalid-feedback">{errors.nameB}</div>
                                        )}
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">
                                            Thể loại <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="category"
                                            className={`form-control ${errors.category ? 'is-invalid' : ''}`}
                                            value={formData.category}
                                            onChange={handleChange}
                                            placeholder="Nhập thể loại"
                                        />
                                        {errors.category && (
                                            <div className="invalid-feedback">{errors.category}</div>
                                        )}
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">
                                            Tác giả <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="author"
                                            className={`form-control ${errors.author ? 'is-invalid' : ''}`}
                                            value={formData.author}
                                            onChange={handleChange}
                                            placeholder="Nhập tên tác giả"
                                        />
                                        {errors.author && (
                                            <div className="invalid-feedback">{errors.author}</div>
                                        )}
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">
                                            Nhà sản xuất <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="producer"
                                            className={`form-control ${errors.producer ? 'is-invalid' : ''}`}
                                            value={formData.producer}
                                            onChange={handleChange}
                                            placeholder="Nhập nhà sản xuất"
                                        />
                                        {errors.producer && (
                                            <div className="invalid-feedback">{errors.producer}</div>
                                        )}
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">
                                            Giá sách (VNĐ)
                                        </label>
                                        <input
                                            type="number"
                                            name="price"
                                            min="0"
                                            step="1000"
                                            className={`form-control ${errors.price ? 'is-invalid' : ''}`}
                                            value={formData.price}
                                            onChange={handleChange}
                                        />
                                        {errors.price && (
                                            <div className="invalid-feedback">{errors.price}</div>
                                        )}
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">
                                            Số lượng
                                        </label>
                                        <input
                                            type="number"
                                            name="amount"
                                            min="0"
                                            step="1"
                                            className={`form-control ${errors.amount ? 'is-invalid' : ''}`}
                                            value={formData.amount}
                                            onChange={handleChange}
                                        />
                                        {errors.amount && (
                                            <div className="invalid-feedback">{errors.amount}</div>
                                        )}
                                    </div>

                                </div>
                            </div>

                            <div className="modal-footer bg-light">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={onClose}
                                >
                                    Hủy
                                </button>

                                <button type="submit" className="btn btn-primary">
                                    {isEdit ? 'Lưu thay đổi' : 'Thêm sách'}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            </div>
        </>
    );
}

export default BookFormModal;
