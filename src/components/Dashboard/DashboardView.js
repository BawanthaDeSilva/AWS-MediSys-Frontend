import React, { useEffect } from "react";

const DashboardView = ({ stats, alerts, onNavigate, patients }) => {
  // Prevent page-level scrolling while this view is mounted
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow || "";
      document.documentElement.style.overflow = prevHtmlOverflow || "";
    };
  }, []);

  // Calculate stats from patients data as fallback
  const totalPatients = patients?.length || 0;
  const activePatients =
    patients?.filter((p) => p.connection_status === "Online").length || 0;
  const criticalAlertsToday =
    patients?.filter(
      (p) => p.heart_rate < 50 || p.heart_rate > 120 || p.oxygen_level < 90
    ).length || 0;
  const unresolvedAlerts =
    alerts?.filter((alert) => !alert.resolved).length || 0;

  const avgHeartRate =
    patients?.length > 0
      ? Math.round(
          patients.reduce((sum, p) => sum + (p.heart_rate || 0), 0) /
            patients.length
        )
      : 0;
  const avgOxygenLevel =
    patients?.length > 0
      ? Math.round(
          patients.reduce((sum, p) => sum + (p.oxygen_level || 0), 0) /
            patients.length
        )
      : 0;

  const hasCriticalAlerts =
    stats?.critical_alerts_today > 0 || criticalAlertsToday > 0;

  return (
    <div className="dashboard-container">
      {/* Header Section */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">Dashboard Overview</h1>
          <p className="dashboard-subtitle">
            Real-time patient monitoring system status
          </p>
        </div>
        <div className="header-actions">
          {/* <button
            className="btn btn--secondary"
            onClick={() => onNavigate && onNavigate("reports")}
          >
            <span className="material-symbols-rounded">analytics</span>
            Reports
          </button> */}
        </div>
      </header>

      {/* Critical Alerts Banner */}
      {hasCriticalAlerts && (
        <div className="alert-banner">
          <div className="alert-content">
            <div className="alert-icon">
              <span className="material-symbols-rounded">emergency</span>
            </div>
            <div className="alert-text">
              <h3 className="alert-title">Critical Alerts Detected</h3>
              <p className="alert-description">
                {stats?.critical_alerts_today || criticalAlertsToday} patient(s)
                require immediate attention
              </p>
            </div>
          </div>
          <button
            className="btn btn--danger"
            onClick={() => onNavigate && onNavigate("alerts")}
          >
            Review Alerts
            <span className="material-symbols-rounded">arrow_forward</span>
          </button>
        </div>
      )}

      {/* Main Content Grid */}
      <main className="dashboard-main">
        {/* Primary KPIs */}
        <section className="kpi-section">
          <h2 className="section-title">System Overview</h2>
          <div className="kpi-grid">
            <div
              className="kpi-card kpi-card--clickable"
              onClick={() => onNavigate && onNavigate("patients")}
            >
              <div className="kpi-icon">
                <span className="material-symbols-rounded">group</span>
              </div>
              <div className="kpi-content">
                <div className="kpi-value">
                  {stats?.total_patients || totalPatients}
                </div>
                <div className="kpi-label">Total Patients</div>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon kpi-icon--success">
                <span className="material-symbols-rounded">
                  online_prediction
                </span>
              </div>
              <div className="kpi-content">
                <div className="kpi-value kpi-value--success">
                  {stats?.active_patients || activePatients}
                </div>
                <div className="kpi-label">Active Now</div>
              </div>
            </div>

            <div
              className="kpi-card kpi-card--clickable"
              onClick={() => onNavigate && onNavigate("alerts")}
            >
              <div className="kpi-icon kpi-icon--danger">
                <span className="material-symbols-rounded">priority_high</span>
              </div>
              <div className="kpi-content">
                <div className="kpi-value kpi-value--danger">
                  {stats?.critical_alerts_today || criticalAlertsToday}
                </div>
                <div className="kpi-label">Critical Alerts</div>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon kpi-icon--warning">
                <span className="material-symbols-rounded">schedule</span>
              </div>
              <div className="kpi-content">
                <div className="kpi-value kpi-value--warning">
                  {stats?.unresolved_alerts || unresolvedAlerts}
                </div>
                <div className="kpi-label">Pending Alerts</div>
              </div>
            </div>
          </div>
        </section>

        {/* Vital Signs Section */}
        <section className="vitals-section">
          <h2 className="section-title">Average Vital Signs Today</h2>
          <div className="vitals-grid">
            <div className="vitals-card">
              <div className="vitals-header">
                <div className="vitals-icon">
                  <span className="material-symbols-rounded">favorite</span>
                </div>
                <div className="vitals-title">Heart Rate</div>
              </div>
              <div className="vitals-value">
                <span className="vitals-number">
                  {stats?.avg_heart_rate_today || avgHeartRate}
                </span>
                <span className="vitals-unit">bpm</span>
              </div>
              <div className="vitals-status">
                <div className="status-indicator status-indicator--normal"></div>
                <span className="status-text">Normal Range</span>
              </div>
            </div>

            <div className="vitals-card">
              <div className="vitals-header">
                <div className="vitals-icon vitals-icon--oxygen">
                  <span className="material-symbols-rounded">air</span>
                </div>
                <div className="vitals-title">Oxygen Level</div>
              </div>
              <div className="vitals-value">
                <span className="vitals-number">
                  {stats?.avg_oxygen_level_today || avgOxygenLevel}
                </span>
                <span className="vitals-unit">%</span>
              </div>
              <div className="vitals-status">
                <div className="status-indicator status-indicator--good"></div>
                <span className="status-text">Good</span>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Actions Section */}
        <section className="actions-section">
          <h2 className="section-title">Quick Actions</h2>
          <div className="actions-grid">
            <button
              className="action-card"
              onClick={() => onNavigate && onNavigate("patients")}
            >
              <div className="action-icon">
                <span className="material-symbols-rounded">person_search</span>
              </div>
              <div className="action-content">
                <div className="action-title">View All Patients</div>
                <div className="action-description">
                  Monitor individual patient status
                </div>
              </div>
            </button>

            <button
              className="action-card"
              onClick={() => onNavigate && onNavigate("alerts")}
            >
              <div className="action-icon">
                <span className="material-symbols-rounded">
                  notifications_active
                </span>
              </div>
              <div className="action-content">
                <div className="action-title">Manage Alerts</div>
                <div className="action-description">
                  Review and resolve notifications
                </div>
              </div>
            </button>

            <button
              className="action-card"
              onClick={() => onNavigate && onNavigate("settings")}
            >
              <div className="action-icon">
                <span className="material-symbols-rounded">tune</span>
              </div>
              <div className="action-content">
                <div className="action-title">System Settings</div>
                <div className="action-description">
                  Configure thresholds and preferences
                </div>
              </div>
            </button>
          </div>
        </section>
      </main>

      <style jsx>{`
        .dashboard-container {
          height: 100vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: var(--bg-0, #fafafa);
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 24px;
        }

        /* Header Styles */
        // .dashboard-header {
        //   display: flex;
        //   justify-content: space-between;
        //   align-items: flex-start;
        //   padding: 32px 0 24px 0;
        //   border-bottom: 1px solid var(--border-1, #e5e5e5);
        //   margin-bottom: 24px;
        // }

        .header-content {
          flex: 1;
        }

        .dashboard-title {
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: var(--text-0, #1a1a1a);
        }

        .dashboard-subtitle {
          font-size: 16px;
          color: var(--text-2, #6b7280);
          margin: 0;
        }

        .header-actions {
          display: flex;
          gap: 12px;
        }

        /* Alert Banner Styles */
        .alert-banner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 24px;
          background: rgba(239, 68, 68, 0.05);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 12px;
          margin-bottom: 32px;
        }

        .alert-content {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .alert-icon {
          width: 48px;
          height: 48px;
          background: rgba(239, 68, 68, 0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--danger, #ef4444);
        }

        .alert-icon .material-symbols-rounded {
          font-size: 24px;
        }

        .alert-title {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 4px 0;
          color: var(--danger, #ef4444);
        }

        .alert-description {
          font-size: 14px;
          margin: 0;
          color: var(--text-1, #4b5563);
        }

        /* Main Content Styles */
        .dashboard-main {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 40px;
          padding-bottom: 40px;
        }

        .section-title {
          font-size: 20px;
          font-weight: 600;
          margin: 0 0 20px 0;
          color: var(--text-0, #1a1a1a);
        }

        /* KPI Section Styles */
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }

        .kpi-card {
          background: white;
          border: 1px solid var(--border-1, #e5e5e5);
          border-radius: 16px;
          padding: 24px;
          display: flex;
          align-items: center;
          gap: 20px;
          transition: all 0.2s ease;
          position: relative;
        }

        .kpi-card--clickable {
          cursor: pointer;
        }

        .kpi-card--clickable:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
        }

        .kpi-icon {
          width: 56px;
          height: 56px;
          background: var(--bg-2, #f3f4f6);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-1, #6b7280);
        }

        .kpi-icon--success {
          background: rgba(34, 197, 94, 0.1);
          color: var(--success, #22c55e);
        }

        .kpi-icon--danger {
          background: rgba(239, 68, 68, 0.1);
          color: var(--danger, #ef4444);
        }

        .kpi-icon--warning {
          background: rgba(245, 158, 11, 0.1);
          color: var(--warning, #f59e0b);
        }

        .kpi-icon .material-symbols-rounded {
          font-size: 28px;
        }

        .kpi-value {
          font-size: 36px;
          font-weight: 700;
          margin-bottom: 4px;
          color: var(--text-0, #1a1a1a);
        }

        .kpi-value--success {
          color: var(--success, #22c55e);
        }

        .kpi-value--danger {
          color: var(--danger, #ef4444);
        }

        .kpi-value--warning {
          color: var(--warning, #f59e0b);
        }

        .kpi-label {
          font-size: 14px;
          font-weight: 500;
          color: var(--text-2, #6b7280);
        }

        /* Vitals Section Styles */
        .vitals-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
          gap: 24px;
        }

        .vitals-card {
          background: white;
          border: 1px solid var(--border-1, #e5e5e5);
          border-radius: 20px;
          padding: 32px;
        }

        .vitals-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
        }

        .vitals-icon {
          width: 48px;
          height: 48px;
          background: rgba(59, 130, 246, 0.1);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary, #3b82f6);
        }

        .vitals-icon--oxygen {
          background: rgba(34, 197, 94, 0.1);
          color: var(--success, #22c55e);
        }

        .vitals-title {
          font-size: 16px;
          font-weight: 600;
          color: var(--text-0, #1a1a1a);
        }

        .vitals-value {
          margin-bottom: 20px;
        }

        .vitals-number {
          font-size: 64px;
          font-weight: 800;
          color: var(--text-0, #1a1a1a);
          line-height: 1;
        }

        .vitals-unit {
          font-size: 20px;
          font-weight: 500;
          color: var(--text-2, #6b7280);
          margin-left: 8px;
        }

        .vitals-status {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .status-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-indicator--normal {
          background: var(--primary, #3b82f6);
        }

        .status-indicator--good {
          background: var(--success, #22c55e);
        }

        .status-text {
          font-size: 14px;
          font-weight: 500;
          color: var(--text-1, #6b7280);
        }

        /* Actions Section Styles */
        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
        }

        .action-card {
          background: white;
          border: 1px solid var(--border-1, #e5e5e5);
          border-radius: 16px;
          padding: 24px;
          display: flex;
          align-items: center;
          gap: 20px;
          transition: all 0.2s ease;
          cursor: pointer;
          text-align: left;
        }

        .action-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
          border-color: var(--primary, #3b82f6);
        }

        .action-icon {
          width: 56px;
          height: 56px;
          background: var(--bg-2, #f3f4f6);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-1, #6b7280);
        }

        .action-title {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 4px;
          color: var(--text-0, #1a1a1a);
        }

        .action-description {
          font-size: 14px;
          color: var(--text-2, #6b7280);
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .dashboard-container {
            padding: 16px;
          }

          .dashboard-title {
            font-size: 28px;
          }

          .kpi-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .vitals-grid,
          .actions-grid {
            grid-template-columns: 1fr;
          }

          .vitals-number {
            font-size: 48px;
          }
        }

        @media (max-width: 480px) {
          .kpi-grid {
            grid-template-columns: 1fr;
          }

          .alert-banner {
            flex-direction: column;
            gap: 16px;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardView;
