import React, { useState, useEffect } from 'react';
import { usersAPI, subjectsAPI, classesAPI, studentsAPI } from '../services/api';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({});
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const loadData = async () => {
    try {
      if (activeTab === 'users') {
        const response = await usersAPI.getAll();
        setUsers(response.data);
        // Загружаем предметы для формы создания учителя
        const subjectsResponse = await subjectsAPI.getAll();
        setSubjects(subjectsResponse.data);
      } else if (activeTab === 'subjects') {
        const response = await subjectsAPI.getAll();
        setSubjects(response.data);
      } else if (activeTab === 'classes') {
        const response = await classesAPI.getAll();
        setClasses(response.data);
      } else if (activeTab === 'students') {
        const response = await studentsAPI.getAll();
        setStudents(response.data);
        // Загружаем классы для формы создания ученика
        const classesResponse = await classesAPI.getAll();
        setClasses(classesResponse.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let dataToSend = { ...formData };
      
      // Удаляем пустой пароль при редактировании
      if (editingId && activeTab === 'users' && !dataToSend.password) {
        delete dataToSend.password;
      }
      
      // Удаляем вложенные объекты, оставляем только ID
      if (activeTab === 'students' && dataToSend.class) {
        dataToSend.classId = dataToSend.class.id;
        delete dataToSend.class;
      }
      
      if (activeTab === 'users' && dataToSend.subjects) {
        dataToSend.subjectIds = dataToSend.subjects.map(s => s.id);
        delete dataToSend.subjects;
      }
      
      if (editingId) {
        // Редактирование
        if (activeTab === 'users') {
          await usersAPI.update(editingId, dataToSend);
        } else if (activeTab === 'subjects') {
          await subjectsAPI.update(editingId, dataToSend);
        } else if (activeTab === 'classes') {
          await classesAPI.update(editingId, dataToSend);
        } else if (activeTab === 'students') {
          await studentsAPI.update(editingId, dataToSend);
        }
      } else {
        // Создание
        if (activeTab === 'users') {
          await usersAPI.create(dataToSend);
        } else if (activeTab === 'subjects') {
          await subjectsAPI.create(dataToSend);
        } else if (activeTab === 'classes') {
          await classesAPI.create(dataToSend);
        } else if (activeTab === 'students') {
          await studentsAPI.create(dataToSend);
        }
      }
      setShowForm(false);
      setFormData({});
      setEditingId(null);
      loadData();
    } catch (error) {
      alert('Ошибка при сохранении: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData(item);
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setShowForm(false);
    setFormData({});
    setEditingId(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены?')) return;
    try {
      if (activeTab === 'users') {
        await usersAPI.delete(id);
      } else if (activeTab === 'subjects') {
        await subjectsAPI.delete(id);
      } else if (activeTab === 'classes') {
        await classesAPI.delete(id);
      } else if (activeTab === 'students') {
        await studentsAPI.delete(id);
      }
      loadData();
    } catch (error) {
      alert('Ошибка при удалении: ' + error.message);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Панель администратора</h2>
        
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <button 
            className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-success'}`}
            onClick={() => setActiveTab('users')}
          >
            Пользователи
          </button>
          <button 
            className={`btn ${activeTab === 'subjects' ? 'btn-primary' : 'btn-success'}`}
            onClick={() => setActiveTab('subjects')}
          >
            Предметы
          </button>
          <button 
            className={`btn ${activeTab === 'classes' ? 'btn-primary' : 'btn-success'}`}
            onClick={() => setActiveTab('classes')}
          >
            Классы
          </button>
          <button 
            className={`btn ${activeTab === 'students' ? 'btn-primary' : 'btn-success'}`}
            onClick={() => setActiveTab('students')}
          >
            Ученики
          </button>
        </div>

        <button className="btn btn-success" onClick={() => {
          setShowForm(!showForm);
          setEditingId(null);
          setFormData({});
        }}>
          {showForm ? 'Отмена' : 'Добавить'}
        </button>

        {showForm && (
          <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
            {activeTab === 'users' && (
              <>
                <div className="form-group">
                  <label>Логин</label>
                  <input
                    type="text"
                    value={formData.username || ''}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Пароль {editingId && '(оставьте пустым, чтобы не менять)'}</label>
                  <input
                    type="password"
                    value={formData.password || ''}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    required={!editingId}
                  />
                </div>
                <div className="form-group">
                  <label>ФИО</label>
                  <input
                    type="text"
                    value={formData.fullName || ''}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Роль</label>
                  <select
                    value={formData.role || ''}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    required
                  >
                    <option value="">Выберите роль</option>
                    <option value="admin">Администратор</option>
                    <option value="teacher">Учитель</option>
                  </select>
                </div>
                {formData.role === 'teacher' && (
                  <div className="form-group">
                    <label>Предметы (удерживайте Ctrl для выбора нескольких)</label>
                    <select
                      multiple
                      value={formData.subjectIds || (formData.subjects?.map(s => s.id)) || []}
                      onChange={(e) => {
                        const selected = Array.from(e.target.selectedOptions, option => parseInt(option.value));
                        setFormData({...formData, subjectIds: selected});
                      }}
                      style={{ height: '120px' }}
                    >
                      {subjects.map(subject => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name}
                        </option>
                      ))}
                    </select>
                    <small style={{ color: '#7f8c8d' }}>
                      Удерживайте Ctrl (Cmd на Mac) для выбора нескольких предметов
                    </small>
                  </div>
                )}
              </>
            )}

            {activeTab === 'subjects' && (
              <>
                <div className="form-group">
                  <label>Название предмета</label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Описание</label>
                  <textarea
                    value={formData.description || ''}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>
              </>
            )}

            {activeTab === 'classes' && (
              <>
                <div className="form-group">
                  <label>Класс (цифра)</label>
                  <input
                    type="number"
                    value={formData.grade || ''}
                    onChange={(e) => setFormData({...formData, grade: parseInt(e.target.value)})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Буква</label>
                  <input
                    type="text"
                    value={formData.letter || ''}
                    onChange={(e) => setFormData({...formData, letter: e.target.value})}
                    required
                  />
                </div>
              </>
            )}

            {activeTab === 'students' && (
              <>
                <div className="form-group">
                  <label>Имя</label>
                  <input
                    type="text"
                    value={formData.firstName || ''}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Фамилия</label>
                  <input
                    type="text"
                    value={formData.lastName || ''}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Класс</label>
                  <select
                    value={formData.classId || (formData.class?.id) || ''}
                    onChange={(e) => setFormData({...formData, classId: parseInt(e.target.value)})}
                    required
                  >
                    <option value="">Выберите класс</option>
                    {classes.map(cls => (
                      <option key={cls.id} value={cls.id}>
                        {cls.grade}{cls.letter}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Сохранить' : 'Создать'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-danger" onClick={handleCancelEdit}>
                  Отмена
                </button>
              )}
            </div>
          </form>
        )}



        <div style={{ marginTop: '2rem' }}>
          {activeTab === 'users' && (
            <table>
              <thead>
                <tr>
                  <th>Логин</th>
                  <th>ФИО</th>
                  <th>Роль</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>{user.fullName}</td>
                    <td>{user.role === 'admin' ? 'Администратор' : 'Учитель'}</td>
                    <td>
                      <button className="btn btn-success" onClick={() => handleEdit(user)} style={{ marginRight: '0.5rem' }}>
                        Редактировать
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(user.id)}>
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'subjects' && (
            <table>
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Описание</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map(subject => (
                  <tr key={subject.id}>
                    <td>{subject.name}</td>
                    <td>{subject.description || '-'}</td>
                    <td>
                      <button className="btn btn-success" onClick={() => handleEdit(subject)} style={{ marginRight: '0.5rem' }}>
                        Редактировать
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(subject.id)}>
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'classes' && (
            <table>
              <thead>
                <tr>
                  <th>Класс</th>
                  <th>Количество учеников</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {classes.map(cls => (
                  <tr key={cls.id}>
                    <td>{cls.grade}{cls.letter}</td>
                    <td>{cls.students?.length || 0}</td>
                    <td>
                      <button className="btn btn-success" onClick={() => handleEdit(cls)} style={{ marginRight: '0.5rem' }}>
                        Редактировать
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(cls.id)}>
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'students' && (
            <table>
              <thead>
                <tr>
                  <th>Фамилия</th>
                  <th>Имя</th>
                  <th>Класс</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student.id}>
                    <td>{student.lastName}</td>
                    <td>{student.firstName}</td>
                    <td>{student.class ? `${student.class.grade}${student.class.letter}` : '-'}</td>
                    <td>
                      <button className="btn btn-success" onClick={() => handleEdit(student)} style={{ marginRight: '0.5rem' }}>
                        Редактировать
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDelete(student.id)}>
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
