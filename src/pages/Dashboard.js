import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="container">
      <div className="card">
        <h2>Добро пожаловать, {user.fullName}!</h2>
        <p>Роль: {user.role === 'admin' ? 'Администратор' : 'Учитель'}</p>
        
        <div style={{ marginTop: '2rem' }}>
          {user.role === 'admin' ? (
            <div>
              <h3 style={{ marginBottom: '1rem' }}>Быстрые действия:</h3>
              <Link to="/admin" className="btn btn-primary" style={{ marginRight: '1rem' }}>
                Админ панель
              </Link>
              <Link to="/public" className="btn btn-success">
                Публичный просмотр оценок
              </Link>
            </div>
          ) : (
            <div>
              <h3>Ваши предметы:</h3>
              {user.subjects && user.subjects.length > 0 ? (
                <ul style={{ marginBottom: '2rem' }}>
                  {user.subjects.map(subject => (
                    <li key={subject.id}>{subject.name}</li>
                  ))}
                </ul>
              ) : (
                <p>У вас пока нет назначенных предметов</p>
              )}
              <Link to="/teacher" className="btn btn-primary" style={{ marginTop: '4rem' }}>
                Выставить оценки
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
