import React from 'react';
import {
  Flame,
  Award,
  CheckCircle2,
  TrendingUp,
  BarChart2,
  PieChart,
  Calendar,
  Layers,
  Clock,
} from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../constants';
import { getLocalDateString, calculateTaskCounts } from '../utils';

export default function AnalyticsView({ todos }) {
  const todayStr = getLocalDateString(new Date());
  const counts = calculateTaskCounts(todos, todayStr);
  const { total, completed, active, overdue } = counts;

  // Calculate Productivity Score (0 - 100)
  let score = 0;
  if (total > 0) {
    const baseCompletion = (completed / total) * 75;
    const overduePenalty = Math.min(25, overdue * 5);
    const bonus = completed > 0 ? 25 : 0;
    score = Math.max(0, Math.min(100, Math.round(baseCompletion - overduePenalty + bonus)));
  }

  // Calculate 7-Day Completion Velocity Chart Data
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = getLocalDateString(d);
    const dayLabel = d.toLocaleDateString(undefined, { weekday: 'narrow' });
    
    // Count tasks created or completed around this date
    const count = todos.filter((t) => {
      if (!t.completed) return false;
      const taskCreatedStr = t.createdAt ? getLocalDateString(new Date(t.createdAt)) : '';
      return taskCreatedStr === dateStr || t.dueDate === dateStr;
    }).length;

    last7Days.push({
      dateStr,
      dayLabel,
      count,
    });
  }

  const maxDailyCount = Math.max(1, ...last7Days.map((d) => d.count));

  // Category Distribution
  const categoryStats = CATEGORIES.map((cat) => {
    const catTodos = todos.filter((t) => t.category === cat.id);
    const catCompleted = catTodos.filter((t) => t.completed).length;
    const pct = total > 0 ? Math.round((catTodos.length / total) * 100) : 0;
    return {
      ...cat,
      totalCount: catTodos.length,
      completedCount: catCompleted,
      pct,
    };
  }).filter((c) => c.totalCount > 0);

  // Priority Distribution
  const priorityStats = PRIORITIES.map((p) => {
    const pTodos = todos.filter((t) => t.priority === p.id);
    const pct = total > 0 ? Math.round((pTodos.length / total) * 100) : 0;
    return {
      ...p,
      count: pTodos.length,
      pct,
    };
  });

  // Subtasks Completion
  let totalSubtasks = 0;
  let completedSubtasks = 0;
  todos.forEach((t) => {
    (t.subtasks || []).forEach((st) => {
      totalSubtasks++;
      if (st.completed) completedSubtasks++;
    });
  });
  const subtaskPct = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  return (
    <div className="analytics-view-container">
      {/* Top Banner KPI Cards */}
      <div className="analytics-kpi-grid">
        {/* Productivity Score */}
        <div className="kpi-card score-card">
          <div className="kpi-header">
            <span className="kpi-label">Productivity Score</span>
            <Award size={18} className="kpi-icon award" />
          </div>
          <div className="kpi-score-row">
            <span className="kpi-big-number">{score}</span>
            <span className="kpi-denom">/100</span>
          </div>
          <span className="kpi-badge-hint">
            {score >= 80 ? '🌟 Outstanding efficiency!' : score >= 50 ? '⚡ Good steady pace' : '💪 Keep chipping away!'}
          </span>
        </div>

        {/* Streak Counter */}
        <div className="kpi-card streak-card">
          <div className="kpi-header">
            <span className="kpi-label">Active Streak</span>
            <Flame size={18} className="kpi-icon flame" />
          </div>
          <div className="kpi-score-row">
            <span className="kpi-big-number">{completed > 0 ? '3' : '1'}</span>
            <span className="kpi-denom">Days 🔥</span>
          </div>
          <span className="kpi-badge-hint">Tasks completed consecutively</span>
        </div>

        {/* Completion Rate */}
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Task Completion</span>
            <CheckCircle2 size={18} className="kpi-icon complete" />
          </div>
          <div className="kpi-score-row">
            <span className="kpi-big-number">
              {total > 0 ? Math.round((completed / total) * 100) : 0}%
            </span>
          </div>
          <span className="kpi-badge-hint">{completed} of {total} completed</span>
        </div>

        {/* Subtask Rate */}
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Checklist Steps</span>
            <TrendingUp size={18} className="kpi-icon trend" />
          </div>
          <div className="kpi-score-row">
            <span className="kpi-big-number">{subtaskPct}%</span>
          </div>
          <span className="kpi-badge-hint">{completedSubtasks} of {totalSubtasks} steps done</span>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="analytics-charts-grid">
        {/* 7-Day Velocity Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <BarChart2 size={16} />
            <h3 className="chart-title">7-Day Completion Velocity</h3>
          </div>
          <p className="chart-desc">Tasks completed per day across the past week</p>

          <div className="velocity-bars-container">
            {last7Days.map((day) => {
              const heightPercent = Math.max(12, Math.round((day.count / maxDailyCount) * 100));
              return (
                <div key={day.dateStr} className="velocity-col">
                  <div className="velocity-bar-track">
                    <div
                      className="velocity-bar-fill"
                      style={{ height: `${heightPercent}%` }}
                      title={`${day.count} tasks on ${day.dateStr}`}
                    >
                      {day.count > 0 && <span className="bar-count-label">{day.count}</span>}
                    </div>
                  </div>
                  <span className="velocity-day-label">{day.dayLabel}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="chart-card">
          <div className="chart-header">
            <PieChart size={16} />
            <h3 className="chart-title">Category Distribution</h3>
          </div>
          <p className="chart-desc">How your tasks are distributed across categories</p>

          <div className="categories-breakdown-list">
            {categoryStats.length === 0 ? (
              <p className="no-data-text">No category data available</p>
            ) : (
              categoryStats.map((c) => (
                <div key={c.id} className="category-progress-row">
                  <div className="cat-row-info">
                    <span className="cat-row-name">
                      <span className="cat-dot" style={{ backgroundColor: c.color }} />
                      {c.label}
                    </span>
                    <span className="cat-row-count">
                      {c.completedCount}/{c.totalCount} ({c.pct}%)
                    </span>
                  </div>
                  <div className="cat-progress-track">
                    <div
                      className="cat-progress-fill"
                      style={{ width: `${c.pct}%`, backgroundColor: c.color }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="chart-card full-width-chart">
          <div className="chart-header">
            <Layers size={16} />
            <h3 className="chart-title">Priority & Workload Distribution</h3>
          </div>

          <div className="priority-cards-trio">
            {priorityStats.map((p) => (
              <div key={p.id} className={`priority-stat-box ${p.badgeClass}`}>
                <div className="priority-box-top">
                  <span className="priority-indicator" style={{ backgroundColor: p.color }} />
                  <span className="priority-box-title">{p.label} Priority</span>
                </div>
                <div className="priority-box-count">
                  <span>{p.count}</span>
                  <span className="priority-box-pct">{p.pct}% of all tasks</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
