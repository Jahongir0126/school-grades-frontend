import React, { useState, useEffect } from 'react';
import { classesAPI, studentsAPI, gradesAPI, subjectsAPI } from '../services/api';

const PublicGrades = () => {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [dates, setDates] = useState([]);
  const [allDates, setAllDates] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentAllGrades, setStudentAllGrades] = useState([]);

  const DATES_PER_PAGE = 10;

  useEffect(() => {
    loadClasses();
    loadSubjects();
  }, []);

  const loadClasses = async () => {
    try {
      const response = await classesAPI.getAll();
      setClasses(response.data);
    } catch (error) {
      console.error('Error loading classes:', error);
    }
  };

  const loadSubjects = async () => {
    try {
      const response = await subjectsAPI.getAll();
      setSubjects(response.data);
    } catch (error) {
      console.error('Error loading subjects:', error);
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
    setSelectedStudent(null);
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
    setSelectedStudent(null);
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

  const getGradeForCell = (studentId, date) => {
    return grades.find(g => 
      g.student.id === studentId && 
      new Date(g.createdAt).toLocaleDateString('ru-RU') === date
    );
  };

  const handleStudentClick = async (student) => {
    setSelectedStudent(student);
    setLoading(true);
    try {
      const response = await gradesAPI.getAll({ studentId: student.id });
      setStudentAllGrades(response.data);
    } catch (error) {
      console.error('Error loading grades:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(allDates.length / DATES_PER_PAGE);

  return (
    <div className="container" style={{ padding: '1rem' }}>
      {!selectedStudent ? (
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
                {subjects.map(subject => (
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
                      <tr 
                        key={student.id} 
                        style={{ 
                          backgroundColor: index % 2 === 0 ? 'white' : '#f8f9fa',
                          cursor: 'pointer'
                        }}
                        onClick={() => handleStudentClick(student)}
                      >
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
                              style={{
                                padding: '0.75rem',
                                border: '1px solid #ddd',
                                textAlign: 'center'
                              }}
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
                                <span style={{ color: '#ccc' }}>-</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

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
              Выберите класс и предмет для просмотра оценок
            </div>
          )}
        </>
      ) : (
        <div>
          <button 
            className="btn btn-danger" 
            onClick={() => setSelectedStudent(null)}
            style={{ marginBottom: '1rem' }}
          >
            ← Назад к списку
          </button>
          
          <h2>Оценки: {selectedStudent.lastName} {selectedStudent.firstName}</h2>
          
          {loading && <div className="loading">Загрузка...</div>}
          
          {studentAllGrades.length > 0 ? (
            <div>
              {Object.entries(
                studentAllGrades.reduce((acc, grade) => {
                  const subjectName = grade.subject.name;
                  if (!acc[subjectName]) {
                    acc[subjectName] = [];
                  }
                  acc[subjectName].push(grade);
                  return acc;
                }, {})
              ).map(([subjectName, subjectGrades]) => {
                const avgGrade = (subjectGrades.reduce((sum, g) => sum + g.value, 0) / subjectGrades.length).toFixed(2);
                
                return (
                  <div key={subjectName} style={{ marginBottom: '2rem' }}>
                    <h3 style={{ 
                      backgroundColor: '#34495e', 
                      color: 'white', 
                      padding: '0.75rem 1rem',
                      borderRadius: '4px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      margin: 0
                    }}>
                      <span>{subjectName}</span>
                      <span style={{ fontSize: '1rem' }}>Средний балл: {avgGrade}</span>
                    </h3>
                    <div style={{ 
                      display: 'flex', 
                      flexWrap: 'wrap', 
                      gap: '0.75rem',
                      padding: '1.5rem',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '0 0 4px 4px'
                    }}>
                      {subjectGrades
                        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                        .map(grade => (
                          <div 
                            key={grade.id}
                            title={`${grade.comment || 'Без комментария'}\nУчитель: ${grade.teacher.fullName}\nДата: ${new Date(grade.createdAt).toLocaleDateString('ru-RU')}`}
                            style={{ cursor: 'help' }}
                          >
                            <span 
                              className={`grade-badge grade-${grade.value}`}
                              style={{
                                fontSize: '1.2rem',
                                padding: '0.5rem 0.75rem',
                                borderRadius: '50%',
                                display: 'inline-block',
                                minWidth: '40px',
                                textAlign: 'center'
                              }}
                            >
                              {grade.value}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ color: '#7f8c8d', padding: '2rem', textAlign: 'center' }}>
              У этого ученика пока нет оценок
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default PublicGrades;
