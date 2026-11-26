
import { useEffect, useState } from 'react';
import api from '../services/api';

function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await api.get('/Dashboard');
                setData(response.data);
            } catch (err) {
                console.error('Lỗi tải Dashboard:', err);
                setError(
                    `Không thể tải dữ liệu Dashboard. Mã lỗi: ${
                        err.response?.status || 'Không xác định'
                    }`
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const statistics = data
        ? [
              {
                  title: 'Tổng số sách',
                  value: data.totalBooks,
                  icon: '📚',
                  color: 'primary'
              },
              {
                  title: 'Tổng số độc giả',
                  value: data.totalReaders,
                  icon: '👥',
                  color: 'success'
              },
              {
                  title: 'Tổng số nhân viên',
                  value: data.totalEmployees,
                  icon: '🧑‍💼',
                  color: 'warning'
              },
              {
                  title: 'Tổng lượt mượn',
                  value: data.totalBorrowRecords,
                  icon: '📖',
                  color: 'info'
              }
          ]
        : [];

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" />
                <p className="mt-3">Đang tải dữ liệu...</p>
            </div>
        );
    }

    if (error) {
        return <div className="alert alert-danger">{error}</div>;
    }

    return (
        <div>
            <div className="mb-4">
                <h3 className="fw-bold">Dashboard</h3>
                <p className="text-secondary">
                    Tổng quan hoạt động hệ thống quản lý thư viện LibriMini.
                </p>
            </div>

            <div className="row g-4">
                {statistics.map((item, index) => (
                    <div className="col-12 col-sm-6 col-xl-3" key={index}>
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body p-4">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <p className="text-secondary mb-2">
                                            {item.title}
                                        </p>

                                        <h2 className="fw-bold mb-0">
                                            {item.value}
                                        </h2>
                                    </div>

                                    <div
                                        className={`bg-${item.color}-subtle rounded-3 p-3`}
                                        style={{ fontSize: '28px' }}
                                    >
                                        {item.icon}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card border-0 shadow-sm mt-4">
                <div className="card-body p-4">
                    <h5 className="fw-bold mb-2">
                        Chào mừng đến với LibriMini!
                    </h5>

                    <p className="text-secondary mb-0">
                        Hệ thống quản lý thư viện giúp quản lý sách,
                        độc giả, nhân viên và hoạt động mượn trả sách.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
