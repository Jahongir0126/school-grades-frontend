import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="navbar">
      <h1>Система управления оценками</h1>
      <nav>
        <Link to="/public">Публичный просмотр</Link>
        {user ? (
          <>
            <Link to="/">Главная</Link>
            {user.role === 'admin' && <Link to="/admin">Админ панель</Link>}
            {user.role === 'teacher' && <Link to="/teacher">Мои предметы</Link>}
            <button className="btn btn-danger" onClick={handleLogout}>Выйти</button>
          </>
        ) : (
          <Link to="/login">Войти</Link>
        )}
      </nav>
    </div>
  );
};

export default Navbar;
