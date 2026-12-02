
import { useEffect, useState } from 'react';

function RegisterCardFormModal({
    show,
    onClose,
    onSubmit,
    registerCard = null,
    saving = false
}) {
    const isEdit = Boolean(registerCard);

    const [formData, setFormData] = useState({
        readerId: '',
        passWord: '',
        statusCard: 'Hoạt động'
    });

    const [error, setError] = useState('');

    useEffect(() => {
        if (show) {
            setFormData({
                readerId: registerCard?.readerId ?? '',
                passWord: '',
                statusCard: registerCard?.statusCard ?? 'Hoạt động'
            });
            setError('');
        }
    }, [show, registerCard]);

    if (!show) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!isEdit && !formData.readerId.trim()) {
            setError('Vui lòng nhập mã độc giả.');
            return;
        }

        if (!isEdit && formData.passWord.length < 6) {
            setError('Mật khẩu phải có ít nhất 6 ký tự.');
            return;
        }

        if (formData.passWord && formData.passWord.length < 6) {
            setError('Mật khẩu mới phải có ít nhất 6 ký tự.');
            return;
        }

        const data = {
            statusCard: formData.statusCard
        };

        if (!isEdit) {
            data.readerId = formData.readerId.trim();
            data.passWord = formData.passWord;
        } else if (formData.passWord.trim()) {
            data.passWord = formData.passWord;
        }

        const result = await onSubmit(data);

        if (result === false) {
            return;
        }
    };

    return (
        <div
            className="modal show d-block"
            tabIndex="-1"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content border-0 shadow">
                    <form onSubmit={handleSubmit}>
                        <div className="modal-header">
                            <h5 className="modal-title fw-bold">
                                {isEdit ? 'Cập nhật thẻ mượn' : 'Thêm thẻ mượn'}
                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                                disabled={saving}
                            ></button>
                        </div>

                        <div className="modal-body">
                            {error && (
                                <div className="alert alert-danger py-2">
                                    {error}
                                </div>
                            )}

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    Mã độc giả <span className="text-danger">*</span>
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    name="readerId"
                                    value={formData.readerId}
                                    onChange={handleChange}
                                    placeholder="Nhập mã độc giả"
                                    maxLength={20}
                                    disabled={isEdit || saving}
                                    required={!isEdit}
                                />

                                {isEdit && (
                                    <small className="text-muted">
                                        Không thể thay đổi mã độc giả của thẻ.
                                    </small>
                                )}
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    {isEdit ? 'Mật khẩu mới' : 'Mật khẩu thẻ'}
                                    {!isEdit && (
                                        <span className="text-danger"> *</span>
                                    )}
                                </label>

                                <input
                                    type="password"
                                    className="form-control"
                                    name="passWord"
                                    value={formData.passWord}
                                    onChange={handleChange}
                                    placeholder={
                                        isEdit
                                            ? 'Để trống nếu không đổi mật khẩu'
                                            : 'Nhập mật khẩu, tối thiểu 6 ký tự'
                                    }
                                    minLength={6}
                                    disabled={saving}
                                    required={!isEdit}
                                />

                                {isEdit && (
                                    <small className="text-muted">
                                        Chỉ nhập khi muốn thay đổi mật khẩu.
                                    </small>
                                )}
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    Trạng thái thẻ
                                </label>

                                <select
                                    className="form-select"
                                    name="statusCard"
                                    value={formData.statusCard}
                                    onChange={handleChange}
                                    disabled={saving}
                                >
                                    <option value="Hoạt động">Hoạt động</option>
                                    <option value="Khóa">Khóa</option>
                                    <option value="Hết hạn">Hết hạn</option>
                                </select>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onClose}
                                disabled={saving}
                            >
                                Hủy
                            </button>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Đang lưu...
                                    </>
                                ) : (
                                    isEdit ? 'Lưu thay đổi' : 'Thêm thẻ'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default RegisterCardFormModal;
