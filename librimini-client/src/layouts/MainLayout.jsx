
import { logout, getCurrentAccount } from '../services/authService';
import './MainLayout.css';

function MainLayout({ children, currentPage, onNavigate }) {
    const account = getCurrentAccount();

    const handleLogout = () => {
        if (window.confirm('Bạn có chắc chắn muốn đăng xuất?')) {
            logout();
            window.location.reload();
        }
    };

    const handleNavigate = (page) => {
        onNavigate(page);
    };

    const isActive = (page) => currentPage === page;

    return (
        <div className="main-layout">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <h3>LibriMini</h3>
                    <small>Library Management</small>
                </div>

                <nav className="sidebar-menu">
                    <div className="menu-heading">TỔNG QUAN</div>

                    <a
                        href="#dashboard"
                        className={`menu-item ${isActive('dashboard') ? 'active' : ''}`}
                        onClick={(e) => {
                            e.preventDefault();
                            handleNavigate('dashboard');
                        }}
                    >
                        <span>📊</span>
                        <span>Dashboard</span>
                    </a>

                    <div className="menu-heading">QUẢN LÝ</div>

                    <a
                        href="#books"
                        className={`menu-item ${isActive('books') ? 'active' : ''}`}
                        onClick={(e) => {
                            e.preventDefault();
                            handleNavigate('books');
                        }}
                    >
                        <span>📚</span>
                        <span>Quản lý sách</span>
                    </a>

                    <a
                        href="#readers"
                        className={`menu-item ${isActive('readers') ? 'active' : ''}`}
                        onClick={(e) => {
                            e.preventDefault();
                            handleNavigate('readers');
                        }}
                    >
                        <span>👥</span>
                        <span>Quản lý độc giả</span>
                    </a>

                    <a
                        href="#registerCards"
                        className={`menu-item ${isActive('registerCards') ? 'active' : ''}`}
                        onClick={(e) => {
                            e.preventDefault();
                            handleNavigate('registerCards');
                        }}
                    >
                        <span>🪪</span>
                        <span>Quản lý thẻ mượn</span>
                    </a>

                    <a
                        href="#borrow-return"
                        className={`menu-item ${isActive('borrow-return') ? 'active' : ''}`}
                        onClick={(e) => {
                            e.preventDefault();
                            handleNavigate('borrow-return');
                        }}
                    >
                        <span>📖</span>
                        <span>Mượn và trả sách</span>
                    </a>

                    {account?.accountType === 'Admin' && (
                        <>
                            <div className="menu-heading">HỆ THỐNG</div>

                            <a
                                href="#employees"
                                className={`menu-item ${isActive('employees') ? 'active' : ''}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleNavigate('employees');
                                }}
                            >
                                <span>🧑‍💼</span>
                                <span>Quản lý nhân viên</span>
                            </a>

                            <a
                                href="#accounts"
                                className={`menu-item ${isActive('accounts') ? 'active' : ''}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleNavigate('accounts');
                                }}
                            >
                                <span>🔐</span>
                                <span>Quản lý tài khoản </span>
                            </a>
                        </>
                    )}
                </nav>

                <div className="sidebar-footer">
                    <small>© 2026 LibriMini</small>
                </div>
            </aside>

            {/* Main content */}
            <div className="main-content">
                <header className="main-header">
                    <div className="header-right">
                        <div className="account-info">
                            <div className="account-avatar">
                                {account?.accountType === 'Admin' ? 'A' : 'E'}
                            </div>

                            <div>
                                <div className="account-name">
                                    {account?.accountId || 'Tài khoản'}
                                </div>

                                <small className="text-secondary">
                                    {account?.accountType === 'Admin'
                                        ? 'Quản trị viên'
                                        : 'Nhân viên'}
                                </small>
                            </div>
                        </div>

                        <button
                            className="btn-logout"
                            onClick={handleLogout}
                        >
                            Đăng xuất
                        </button>
                    </div>
                </header>

                <main className="page-content">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default MainLayout;
