import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FiChevronLeft, FiChevronRight, FiCalendar,
  FiUser, FiUsers, FiCheckCircle, FiClock, FiPlus,
} from 'react-icons/fi';
import { taskAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  addDays, isSameMonth, isSameDay, addMonths, subMonths,
} from 'date-fns';
import './style/Calendar.css';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const Calendar = () => {
  const { user } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [tasks,        setTasks]        = useState([]);
  const [dayTasks,     setDayTasks]     = useState([]);
  const [loading,      setLoading]      = useState(true);

  // ── fetch all tasks for grid dots ─────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    try {
      const res = await taskAPI.getAll({});
      setTasks(res.data || []);
    } catch { console.error('Failed to fetch tasks'); }
    finally   { setLoading(false); }
  }, []);

  // ── fetch tasks for selected day ──────────────────────────────────────────
  const fetchDayTasks = useCallback(async (date) => {
    try {
      const res = await taskAPI.getByDate(format(date, 'yyyy-MM-dd'));
      setDayTasks(res.data || []);
    } catch { setDayTasks([]); }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);
  useEffect(() => { fetchDayTasks(selectedDate); }, [selectedDate, fetchDayTasks]);

  // Refresh day panel every 60 s so countdown / auto-delete updates
  useEffect(() => {
    const id = setInterval(() => fetchDayTasks(selectedDate), 60_000);
    return () => clearInterval(id);
  }, [selectedDate, fetchDayTasks]);

  // ── helpers ───────────────────────────────────────────────────────────────
  const isCreator = (task) =>
    String(task.creator?._id || task.creator) === String(user?._id);

  const isDone = (task) => task.status === 'DONE';

  // Returns hours left before auto-delete, or null if not done
  const hoursLeft = (task) => {
    if (!task.doneAt) return null;
    const ms = new Date(task.doneAt).getTime() + 24 * 60 * 60 * 1000 - Date.now();
    return Math.max(0, Math.floor(ms / (1000 * 60 * 60)));
  };

  const getAssigneeNames = (task) =>
    task.assignedTo?.length
      ? task.assignedTo.map(u => `${u.firstName} ${u.lastName}`).join(', ')
      : null;

  // ── calendar grid ─────────────────────────────────────────────────────────
  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const startDate  = startOfWeek(monthStart);
    const endDate    = endOfWeek(endOfMonth(monthStart));

    const rows = []; let days = []; let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay  = day;
        const cellTasks = tasks.filter(t => isSameDay(new Date(t.dueDate), day));
        const hasDone   = cellTasks.some(t => isDone(t));

        days.push(
          <div key={day.toString()}
            className={[
              'calendar-cell',
              !isSameMonth(day, monthStart) ? 'disabled' : '',
              isSameDay(day, selectedDate)  ? 'selected' : '',
              isSameDay(day, new Date())    ? 'today'    : '',
            ].filter(Boolean).join(' ')}
            onClick={() => setSelectedDate(cloneDay)}
          >
            <span className="day-number">{format(day, 'd')}</span>
            {cellTasks.length > 0 && (
              <div className="task-indicators">
                {cellTasks.slice(0, 3).map((task, idx) => (
                  <span key={idx}
                    className={`task-dot ${isDone(task) ? 'done' : task.priority.toLowerCase()}`}
                  />
                ))}
              </div>
            )}
            {hasDone && <span className="cell-done-badge">✓</span>}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(<div className="calendar-row" key={day.toString()}>{days}</div>);
      days = [];
    }
    return <div className="calendar-body">{rows}</div>;
  };

  if (loading) return (
    <div className="calendar-loading">
      <div className="loading-spinner" />
      <p>Loading calendar...</p>
    </div>
  );

  return (
    <div className="calendar-page">
      <div className="page-header">
        <h1 className="page-title">Calendar</h1>
        <p className="page-subtitle">View your tasks by date</p>
      </div>

      <div className="calendar-layout">
        {/* ── Grid ── */}
        <div className="calendar-container">
          <div className="calendar-header">
            <button className="nav-btn" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
              <FiChevronLeft size={20} />
            </button>
            <h2 className="month-title">{format(currentMonth, 'MMMM yyyy')}</h2>
            <button className="nav-btn" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
              <FiChevronRight size={20} />
            </button>
          </div>

          <div className="calendar-days">
            {DAY_NAMES.map(d => <div key={d} className="day-name">{d}</div>)}
          </div>

          {renderCells()}

          <div className="calendar-legend">
            <div className="legend-item"><span className="task-dot high"   /><span>High</span></div>
            <div className="legend-item"><span className="task-dot medium" /><span>Medium</span></div>
            <div className="legend-item"><span className="task-dot low"    /><span>Low</span></div>
            <div className="legend-item"><span className="task-dot done"   /><span>Done</span></div>
          </div>
        </div>

        {/* ── Day panel ── */}
        <div className="day-tasks-container">
          <div className="day-tasks-header">
            <FiCalendar size={20} />
            <h3>Tasks for {format(selectedDate, 'MMMM d, yyyy')}</h3>
          </div>

          {dayTasks.length === 0 ? (
            <div className="no-day-tasks">
              <p>No tasks scheduled for this day</p>
              <Link to="/create-task" className="add-task-link">
                <FiPlus size={14} /> Add a task
              </Link>
            </div>
          ) : (
            <div className="day-tasks-list">
              {dayTasks.map(task => {
                const done      = isDone(task);
                const creator   = isCreator(task);
                const assignees = getAssigneeNames(task);
                const hl        = hoursLeft(task);

                return (
                  <div key={task._id}
                    className={`day-task-item ${done ? 'task-done' : ''}`}
                  >
                    {/* ── Header row: status + priority ── */}
                    <div className="task-status-row">
                      <span className={`status-dot status-${task.status.replace(/ /g, '-').toLowerCase()}`} />
                      <span className="task-status-label">{task.status}</span>
                      {done && (
                        <span className="done-badge">
                          <FiCheckCircle size={12} /> DONE
                        </span>
                      )}
                      <span className={`priority-badge ${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </div>

                    {/* ── Summary + description ── */}
                    <div className="task-main-info">
                      <h4 className={done ? 'task-summary-done' : ''}>{task.summary}</h4>
                      <p className="task-desc">{task.description}</p>
                    </div>

                    {/* ── Assigned-to (project lead view) ── */}
                    {creator && assignees && (
                      <div className="task-assignee-row">
                        <FiUsers size={13} />
                        <span>Assigned to: <strong>{assignees}</strong></span>
                      </div>
                    )}

                    {/* ── Assigned-by (member view) ── */}
                    {!creator && task.creator && (
                      <div className="task-assignee-row task-from-lead">
                        <FiUser size={13} />
                        <span>
                          Assigned by:{' '}
                          <strong>
                            {task.creator.firstName} {task.creator.lastName}
                          </strong>
                        </span>
                      </div>
                    )}

                    {/* ── Auto-delete countdown ── */}
                    {done && hl !== null && (
                      <div className="done-countdown">
                        <FiClock size={12} />
                        <span>
                          {hl === 0
                            ? 'Removing from calendar soon…'
                            : `Auto-removes in ${hl}h`}
                        </span>
                      </div>
                    )}

                    <div className="task-due-row">
                      <FiCalendar size={12} />
                      <span>Due {format(new Date(task.dueDate), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calendar;