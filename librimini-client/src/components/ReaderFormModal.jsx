
import { useEffect, useState } from 'react';

function ReaderFormModal({ show, onClose, onSubmit, reader = null }) {
    const isEdit = Boolean(reader);

    const initialForm = {
        readerId: '',
        fullnames: '',
        gender: '',
        birthdayR: '',
        address: '',
        phone: '',
        email: ''
    };

    const [formData, setFormData] = useState(initialForm);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (reader) {
            setFormData({
                readerId: reader.readerId ?? '',
                fullnames: reader.fullnames ?? '',
                gender: reader.gender ?? '',
                birthdayR: reader.birthdayR
                    ? String(reader.birthdayR).substring(0, 10)
                    : '',
                address: reader.address ?? '',
                phone: reader.phone ?? '',
                email: reader.email ?? ''
            });
        } else {
            setFormData(initialForm);
        }

        setErrors({});
    }, [reader, show]);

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

        if (!formData.readerId.trim()) {
            newErrors.readerId = 'Vui lòng nhập mã độc giả.';
        }

        if (!formData.fullnames.trim()) {
            newErrors.fullnames = 'Vui lòng nhập họ và tên độc giả.';
        }

        if (!formData.gender) {
            newErrors.gender = 'Vui lòng chọn giới tính.';
        }

        if (!formData.birthdayR) {
            newErrors.birthdayR = 'Vui lòng chọn ngày sinh.';
        } else {
            const selectedDate = new Date(`${formData.birthdayR}T00:00:00`);
            const today = new Date();
            today.setHours(23, 59, 59, 999);

            if (Number.isNaN(selectedDate.getTime())) {
                newErrors.birthdayR = 'Ngày sinh không hợp lệ.';
            } else if (selectedDate > today) {
                newErrors.birthdayR = 'Ngày sinh không được ở tương lai.';
            }
        }

        if (formData.phone.trim()) {
            const phoneRegex = /^[0-9+()\-\s]{8,15}$/;

            if (!phoneRegex.test(formData.phone.trim())) {
                newErrors.phone = 'Số điện thoại không hợp lệ.';
            }
        }

        if (formData.email.trim()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(formData.email.trim())) {
                newErrors.email = 'Địa chỉ email không hợp lệ.';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        const readerData = {
            readerId: formData.readerId.trim(),
            fullnames: formData.fullnames.trim(),
            gender: formData.gender,
            birthdayR: formData.birthdayR,
            address: formData.address.trim(),
            phone: formData.phone.trim(),
            email: formData.email.trim()
        };

        onSubmit(readerData);
    };

    return (
        <div
            className="modal show d-block"
            tabIndex="-1"
            role="dialog"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        >
            <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content border-0 shadow">

                    {/* Header */}
                    <div className="modal-header">
                        <h5 className="modal-title fw-bold">
                            {isEdit
                                ? '✏️ Cập nhật thông tin độc giả'
                                : '👥 Thêm độc giả mới'}
                        </h5>

                        <button
                            type="button"
                            className="btn-close"
                            onClick={onClose}
                            aria-label="Đóng"
                        />
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body p-4">
                            <div className="row g-3">

                                {/* Mã độc giả */}
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Mã độc giả <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="readerId"
                                        className={`form-control ${errors.readerId ? 'is-invalid' : ''}`}
                                        value={formData.readerId}
                                        onChange={handleChange}
                                        disabled={isEdit}
                                        placeholder="Nhập mã độc giả"
                                    />
                                    {errors.readerId && (
                                        <div className="invalid-feedback">
                                            {errors.readerId}
                                        </div>
                                    )}
                                </div>

                                {/* Họ tên */}
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Họ và tên <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="fullnames"
                                        className={`form-control ${errors.fullnames ? 'is-invalid' : ''}`}
                                        value={formData.fullnames}
                                        onChange={handleChange}
                                        placeholder="Nhập họ và tên"
                                    />
                                    {errors.fullnames && (
                                        <div className="invalid-feedback">
                                            {errors.fullnames}
                                        </div>
                                    )}
                                </div>

                                {/* Giới tính */}
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Giới tính <span className="text-danger">*</span>
                                    </label>
                                    <select
                                        name="gender"
                                        className={`form-select ${errors.gender ? 'is-invalid' : ''}`}
                                        value={formData.gender}
                                        onChange={handleChange}
                                    >
                                        <option value="">-- Chọn giới tính --</option>
                                        <option value="Nam">Nam</option>
                                        <option value="Nữ">Nữ</option>
                                    </select>
                                    {errors.gender && (
                                        <div className="invalid-feedback">
                                            {errors.gender}
                                        </div>
                                    )}
                                </div>

                                {/* Ngày sinh */}
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Ngày sinh <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        name="birthdayR"
                                        className={`form-control ${errors.birthdayR ? 'is-invalid' : ''}`}
                                        value={formData.birthdayR}
                                        onChange={handleChange}
                                    />
                                    {errors.birthdayR && (
                                        <div className="invalid-feedback">
                                            {errors.birthdayR}
                                        </div>
                                    )}
                                </div>

                                {/* Số điện thoại */}
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Số điện thoại
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="Nhập số điện thoại"
                                    />
                                    {errors.phone && (
                                        <div className="invalid-feedback">
                                            {errors.phone}
                                        </div>
                                    )}
                                </div>

                                {/* Email */}
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="example@email.com"
                                    />
                                    {errors.email && (
                                        <div className="invalid-feedback">
                                            {errors.email}
                                        </div>
                                    )}
                                </div>

                                {/* Địa chỉ */}
                                <div className="col-12">
                                    <label className="form-label fw-semibold">
                                        Địa chỉ
                                    </label>
                                    <textarea
                                        name="address"
                                        className="form-control"
                                        rows="2"
                                        value={formData.address}
                                        onChange={handleChange}
                                        placeholder="Nhập địa chỉ"
                                    />
                                </div>

                            </div>
                        </div>

                        {/* Footer */}
                        <div className="modal-footer bg-light">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onClose}
                            >
                                Hủy
                            </button>

                            <button type="submit" className="btn btn-primary">
                                {isEdit ? 'Lưu thay đổi' : 'Thêm độc giả'}
                            </button>
                        </div>
                    </form>

                </div>
            </div>
        </div>
    );
}

export default ReaderFormModal;
