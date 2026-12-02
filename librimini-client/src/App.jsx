
import { useState, useEffect } from 'react';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import Readers from './pages/Readers';
import RegisterCards from './pages/RegisterCards';
import RegisterBooks from './pages/RegisterBooks';
import Employees from './pages/Employees';
import EmployeeAccounts from './pages/EmployeeAccounts';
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

            case 'registerCards':
                return <RegisterCards />;

            case 'borrow-return':
                return <RegisterBooks />;

            case 'employees':
                return <Employees />;

            case 'accounts':
                return <EmployeeAccounts />;

            default:
                return <Dashboard />;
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
