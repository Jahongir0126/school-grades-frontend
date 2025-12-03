import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { classesAPI, studentsAPI, gradesAPI } from '../services/api';

const TeacherPanel = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [dates, setDates] = useState([]);
  const [allDates, setAllDates] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [editingCell, setEditingCell] = useState(null);
  
  const DATES_PER_PAGE = 10;

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      const response = await classesAPI.getAll();
      setClasses(response.data);
    } catch (error) {
      console.error('Error loading classes:', error);
    }
  };

  const loadStudentsAndGrades = async (classId, subjectId) => {
    if (!classId || !subjectId) return;
    
    setLoading(true);
    try {
      const studentsResponse = await studentsAPI.getAll(classId);
      setStudents(studentsResponse.data);

      const gradesResponse = await gradesAPI.getAll({ classId });
      const filteredGrades = gradesResponse.data.filter(
        grade => grade.subject.id === parseInt(subjectId)
      );
      
      setGrades(filteredGrades);

      // Генерируем последние 31 день
      const generatedDates = [];
      const today = new Date();
      for (let i = 0; i < 31; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        generatedDates.push(date.toLocaleDateString('ru-RU'));
      }

      setAllDates(generatedDates);
      setCurrentPage(0);
      setDates(generatedDates.slice(0, DATES_PER_PAGE));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClassChange = (classId) => {
    setSelectedClass(classId);
    if (classId && selectedSubject) {
      loadStudentsAndGrades(classId, selectedSubject);
    } else {
      setStudents([]);
      setGrades([]);
      setDates([]);
      setAllDates([]);
      setCurrentPage(0);
    }
  };

  const handleSubjectChange = (subjectId) => {
    setSelectedSubject(subjectId);
    if (selectedClass && subjectId) {
      loadStudentsAndGrades(selectedClass, subjectId);
    } else {
      setStudents([]);
      setGrades([]);
      setDates([]);
      setAllDates([]);
      setCurrentPage(0);
    }
  };

  const handlePageChange = (newPage) => {
    const start = newPage * DATES_PER_PAGE;
    const end = start + DATES_PER_PAGE;
    setDates(allDates.slice(start, end));
    setCurrentPage(newPage);
  };

  const totalPages = Math.ceil(allDates.length / DATES_PER_PAGE);

  const getGradeForCell = (studentId, date) => {
    return grades.find(g => 
      g.student.id === studentId && 
      new Date(g.createdAt).toLocaleDateString('ru-RU') === date
    );
  };

  const handleCellClick = (studentId, date, existingGrade) => {
    if (existingGrade) {
      setEditingCell({ studentId, date, grade: existingGrade, mode: 'edit' });
    } else {
      setEditingCell({ studentId, date, mode: 'add' });
    }
  };

  const handleAddGrade = async (value) => {
    try {
      // Преобразуем дату из формата DD.MM.YYYY в ISO
      const dateParts = editingCell.date.split('.');
      const isoDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}T12:00:00.000Z`;
      
      await gradesAPI.create({
        value: parseInt(value),
        comment: '',
        studentId: editingCell.studentId,
        subjectId: parseInt(selectedSubject),
        createdAt: isoDate,
      });
      setEditingCell(null);
      loadStudentsAndGrades(selectedClass, selectedSubject);
    } catch (error) {
      alert('Ошибка при добавлении оценки: ' + error.message);
    }
  };

  const handleDeleteGrade = async () => {
    if (!window.confirm('Удалить оценку?')) return;
    try {
      await gradesAPI.delete(editingCell.grade.id);
      setEditingCell(null);
      loadStudentsAndGrades(selectedClass, selectedSubject);
    } catch (error) {
      alert('Ошибка при удалении: ' + error.message);
    }
  };

  return (
    <div className="container" style={{ padding: '1rem' }}>
      {!user?.subjects || user.subjects.length === 0 ? (
        <div className="error">
          У вас нет назначенных предметов. Обратитесь к администратору.
        </div>
      ) : (
        <>
          <div style={{ 
            display: 'flex', 
            gap: '2rem', 
            marginBottom: '2rem',
            alignItems: 'center'
          }}>
            <div>
              <select 
                value={selectedClass} 
                onChange={(e) => handleClassChange(e.target.value)}
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  padding: '0.5rem 1rem',
                  border: '2px solid #3498db',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                  minWidth: '120px'
                }}
              >
                <option value="">Класс</option>
                {classes.map(cls => (
                  <option key={cls.id} value={cls.id}>
                    {cls.grade}{cls.letter}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select 
                value={selectedSubject} 
                onChange={(e) => handleSubjectChange(e.target.value)}
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  padding: '0.5rem 1rem',
                  border: '2px solid #3498db',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                  minWidth: '200px'
                }}
              >
                <option value="">Предмет</option>
                {user?.subjects?.map(subject => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedClass && selectedSubject && (
              <div style={{ color: '#7f8c8d', fontSize: '0.9rem' }}>
                {new Date().getFullYear()}/{new Date().getFullYear() + 1} учебный год
              </div>
            )}
          </div>

          {loading && <div className="loading">Загрузка...</div>}

          {students.length > 0 && selectedSubject && selectedClass && (
            <>
              {/* Пагинация сверху */}
              {totalPages > 1 && (
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center',
                  gap: '1rem',
                  marginBottom: '1rem'
                }}>
                  <button 
                    className="btn btn-primary"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 0}
                    style={{ opacity: currentPage === 0 ? 0.5 : 1 }}
                  >
                    ← Предыдущие 10 дней
                  </button>
                  <span style={{ color: '#7f8c8d' }}>
                    Страница {currentPage + 1} из {totalPages}
                  </span>
                  <button 
                    className="btn btn-primary"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages - 1}
                    style={{ opacity: currentPage >= totalPages - 1 ? 0.5 : 1 }}
                  >
                    Следующие 10 дней →
                  </button>
                </div>
              )}

              <div style={{ 
                overflowX: 'auto',
                border: '1px solid #ddd',
                borderRadius: '4px',
                backgroundColor: 'white'
              }}>
              <table style={{ 
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.9rem'
              }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ 
                      padding: '0.75rem',
                      border: '1px solid #ddd',
                      position: 'sticky',
                      left: 0,
                      backgroundColor: '#f8f9fa',
                      zIndex: 2,
                      minWidth: '40px',
                      textAlign: 'center'
                    }}>№</th>
                    <th style={{ 
                      padding: '0.75rem',
                      border: '1px solid #ddd',
                      position: 'sticky',
                      left: '40px',
                      backgroundColor: '#f8f9fa',
                      zIndex: 2,
                      minWidth: '200px',
                      textAlign: 'left'
                    }}>Ученик</th>
                    {dates.map((date, index) => (
                      <th key={index} style={{ 
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        minWidth: '70px',
                        textAlign: 'center',
                        fontSize: '0.85rem'
                      }}>
                        {date}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, index) => (
                    <tr key={student.id} style={{ 
                      backgroundColor: index % 2 === 0 ? 'white' : '#f8f9fa'
                    }}>
                      <td style={{ 
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        position: 'sticky',
                        left: 0,
                        backgroundColor: index % 2 === 0 ? 'white' : '#f8f9fa',
                        fontWeight: 'bold',
                        textAlign: 'center',
                        zIndex: 1
                      }}>
                        {index + 1}
                      </td>
                      <td style={{ 
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        position: 'sticky',
                        left: '40px',
                        backgroundColor: index % 2 === 0 ? 'white' : '#f8f9fa',
                        zIndex: 1
                      }}>
                        {student.lastName} {student.firstName}
                      </td>
                      {dates.map((date, dateIndex) => {
                        const grade = getGradeForCell(student.id, date);
                        return (
                          <td 
                            key={dateIndex}
                            onClick={() => handleCellClick(student.id, date, grade)}
                            style={{
                              padding: '0.75rem',
                              border: '1px solid #ddd',
                              textAlign: 'center',
                              cursor: 'pointer',
                              transition: 'background-color 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e3f2fd'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                          >
                            {grade ? (
                              <span className={`grade-badge grade-${grade.value}`} style={{
                                padding: '0.25rem 0.5rem',
                                borderRadius: '4px',
                                fontWeight: 'bold'
                              }}>
                                {grade.value}
                              </span>
                            ) : (
                              <span style={{ 
                                color: '#ccc', 
                                fontSize: '1.5rem',
                                fontWeight: 'bold'
                              }}>□</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Пагинация снизу */}
            {totalPages > 1 && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center',
                gap: '1rem',
                marginTop: '1rem'
              }}>
                <button 
                  className="btn btn-primary"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 0}
                  style={{ opacity: currentPage === 0 ? 0.5 : 1 }}
                >
                  ← Предыдущие 10 дней
                </button>
                <span style={{ color: '#7f8c8d' }}>
                  Страница {currentPage + 1} из {totalPages}
                </span>
                <button 
                  className="btn btn-primary"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages - 1}
                  style={{ opacity: currentPage >= totalPages - 1 ? 0.5 : 1 }}
                >
                  Следующие 10 дней →
                </button>
              </div>
            )}
          </>
          )}

          {!selectedClass && !selectedSubject && (
            <div style={{ 
              textAlign: 'center', 
              padding: '3rem',
              color: '#7f8c8d',
              fontSize: '1.1rem'
            }}>
              Выберите класс и предмет для начала работы
            </div>
          )}
        </>
      )}

      {editingCell && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="card" style={{ 
            maxWidth: '400px', 
            width: '90%',
            padding: '2rem'
          }}>
            {editingCell.mode === 'edit' ? (
              <>
                <h3>Оценка: {editingCell.grade.value}</h3>
                <p>Дата: {editingCell.date}</p>
                {editingCell.grade.comment && (
                  <p>Комментарий: {editingCell.grade.comment}</p>
                )}
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button 
                    className="btn btn-danger" 
                    onClick={handleDeleteGrade}
                    style={{ flex: 1 }}
                  >
                    Удалить
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => setEditingCell(null)}
                    style={{ flex: 1 }}
                  >
                    Закрыть
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>Поставить оценку</h3>
                <p>Дата: {editingCell.date}</p>
                <div style={{ 
                  display: 'flex', 
                  gap: '0.5rem', 
                  justifyContent: 'center',
                  marginTop: '1rem'
                }}>
                  {[1, 2, 3, 4, 5].map(value => (
                    <button
                      key={value}
                      className={`grade-badge grade-${value}`}
                      onClick={() => handleAddGrade(value)}
                      style={{ 
                        fontSize: '2rem', 
                        padding: '1rem 1.5rem',
                        cursor: 'pointer',
                        border: 'none'
                      }}
                    >
                      {value}
                    </button>
                  ))}
                </div>
                <button 
                  className="btn btn-danger" 
                  onClick={() => setEditingCell(null)}
                  style={{ width: '100%', marginTop: '1rem' }}
                >
                  Отмена
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherPanel;
