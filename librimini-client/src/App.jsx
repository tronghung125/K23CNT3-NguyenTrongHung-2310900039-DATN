
import { useState, useEffect } from 'react';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import Readers from './pages/Readers';
import { getCurrentAccount, logout } from './services/authService';

function App() {
    const [account, setAccount] = useState(null);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [currentPage, setCurrentPage] = useState('dashboard');

    useEffect(() => {
        const token = localStorage.getItem('token');
        const currentAccount = getCurrentAccount();

        if (token && currentAccount) {
            setAccount(currentAccount);
        } else {
            logout();
            setAccount(null);
        }

        setCheckingAuth(false);
    }, []);

    if (checkingAuth) {
        return (
            <div className="min-vh-100 d-flex justify-content-center align-items-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Đang tải...</span>
                </div>
            </div>
        );
    }

    if (!account) return <Login />;

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <Dashboard />;

            case 'books':
                return <Books />;

            case 'readers':
                return <Readers />;

            default:
                return (
                    <div className="container-fluid py-4">
                        <div className="card border-0 shadow-sm">
                            <div className="card-body text-center py-5">
                                <h4 className="fw-bold">Chức năng đang phát triển</h4>
                                <p className="text-muted mb-0">
                                    Chức năng này sẽ được xây dựng trong các bước tiếp theo.
                                </p>
                            </div>
                        </div>
                    </div>
                );
        }
    };

    return (
        <MainLayout
            currentPage={currentPage}
            onNavigate={setCurrentPage}
        >
            {renderPage()}
        </MainLayout>
    );
}

export default App;
