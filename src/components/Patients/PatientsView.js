import React, { useState } from "react";
import { useAppContext } from "../../context/AppContext";
import PatientForm from "./PatientForm";
import {
  createPatient,
  updatePatient,
  deletePatient,
} from "../../services/api";

const PatientsView = ({ patients }) => {
  const { loading, refreshData } = useAppContext();
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");

  const handleAddPatient = () => {
    setEditingPatient(null);
    setShowForm(true);
  };

  const handleEditPatient = (patient) => {
    setEditingPatient(patient);
    setShowForm(true);
  };

  const handleDeletePatient = (patient) => {
    console.log("Setting delete confirm for patient:", patient); // Debug log
    setDeleteConfirm(patient);
  };

const confirmDelete = async () => {
  if (!deleteConfirm) return;

  try {
    await deletePatient(deleteConfirm.patient_id);
    setDeleteConfirm(null);
    refreshData();
  } catch (error) {
    console.error("Delete error:", error);
    alert(`Error deleting patient: ${error.message}`);
    // keep modal open
  }
};


  const handleSavePatient = async (patientData) => {
    try {
      if (editingPatient) {
        await updatePatient(editingPatient.patient_id, patientData);
      } else {
        await createPatient(patientData);
      }
      setShowForm(false);
      setEditingPatient(null);
      refreshData();
    } catch (error) {
      throw error;
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingPatient(null);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Filter and sort patients
  const filteredAndSortedPatients = patients
    ?.filter((patient) => {
      const matchesSearch =
        patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.patient_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.medical_conditions
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        patient.connection_status.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    })
    ?.sort((a, b) => {
      let aValue = a[sortField] ?? "";
      let bValue = b[sortField] ?? "";

      if (typeof aValue === "string") aValue = aValue.toLowerCase();
      if (typeof bValue === "string") bValue = bValue.toLowerCase();

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });


const getVitalStatus = (value, type) => {
  const num = Number(value);
  if (isNaN(num)) return "unknown";

  if (type === "heart_rate") {
    if (num < 50 || num > 120) return "critical";
    if (num < 60 || num > 100) return "warning";
    return "normal";
  }

  if (type === "oxygen_level") {
    if (num < 90) return "critical";
    if (num < 95) return "warning";
    return "normal";
  }

  return "normal";
};


const formatLastReading = (timestamp) => {
  if (!timestamp) return "No data";

  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
  if (diffMinutes < 2880) return "Yesterday";
  return date.toLocaleDateString();
};


  if (loading) {
    return (
      <div className="patients-container">
        <div className="loading-state">
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
          <h3>Loading patients...</h3>
          <p>Please wait while we fetch the latest patient data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="patients-container">
      {/* Header Section */}
      <div className="patients-header">
        <div className="header-info">
          <h1 className="page-title">
            Patients
            <span className="patient-count">
              ({filteredAndSortedPatients.length})
            </span>
          </h1>
          <p className="page-subtitle">
            Manage patient records and monitor vital signs
          </p>
        </div>

        <div className="header-actions">
          {showForm ? (
            <button
              onClick={() => setShowForm(false)}
              className="btn btn--secondary"
            >
              <span className="material-symbols-rounded">list</span>
              View Patient List
            </button>
          ) : (
            <button onClick={handleAddPatient} className="btn btn--primary">
              <span className="material-symbols-rounded">person_add</span>
              Add New Patient
            </button>
          )}
        </div>
      </div>

      {/* Filters and Search */}
      {!showForm && patients && patients.length > 0 && (
        <div className="patients-filters">
          <div className="search-container">
            <span className="material-symbols-rounded search-icon">search</span>
            <input
              type="text"
              placeholder="Search patients by name, ID, or condition..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-container">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="patients-content">
        {!patients || patients.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <span className="material-symbols-rounded">group</span>
            </div>
            <h3>No Patients Found</h3>
            <p>
              Start by adding your first patient to begin monitoring their vital
              signs
            </p>
            <button onClick={handleAddPatient} className="btn btn--primary">
              <span className="material-symbols-rounded">person_add</span>
              Add Your First Patient
            </button>
          </div>
        ) : showForm ? (
          <div className="form-container">
            <PatientForm
              patient={editingPatient}
              onSave={handleSavePatient}
              onCancel={handleCancelForm}
              isEditing={!!editingPatient}
              inline={true}
            />
          </div>
        ) : (
          <div className="table-container">
            <div className="table-wrapper">
              <table className="patients-table">
                <thead>
                  <tr>
                    <th
                      className={`sortable ${
                        sortField === "patient_id"
                          ? `sorted-${sortDirection}`
                          : ""
                      }`}
                      onClick={() => handleSort("patient_id")}
                    >
                      <div className="th-content">
                        Patient ID
                        <span className="material-symbols-rounded sort-icon">
                          swap_vert
                        </span>
                      </div>
                    </th>
                    <th
                      className={`sortable ${
                        sortField === "name" ? `sorted-${sortDirection}` : ""
                      }`}
                      onClick={() => handleSort("name")}
                    >
                      <div className="th-content">
                        Name
                        <span className="material-symbols-rounded sort-icon">
                          swap_vert
                        </span>
                      </div>
                    </th>
                    <th
                      className={`sortable ${
                        sortField === "age" ? `sorted-${sortDirection}` : ""
                      }`}
                      onClick={() => handleSort("age")}
                    >
                      <div className="th-content">
                        Age
                        <span className="material-symbols-rounded sort-icon">
                          swap_vert
                        </span>
                      </div>
                    </th>
                    <th>Gender</th>
                    <th>Medical Conditions</th>
                    <th>Heart Rate</th>
                    <th>Oxygen Level</th>
                    <th>Last Reading</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAndSortedPatients.map((patient) => (
                    <tr key={patient.patient_id} className="patient-row">
                      <td className="patient-id">
                        <span className="id-badge">{patient.patient_id}</span>
                      </td>
                      <td className="patient-name">
                        <div className="name-cell">
                          <span className="name">{patient.name}</span>
                        </div>
                      </td>
                      <td className="patient-age">{patient.age}</td>
                      <td className="patient-gender">
                        <span className="gender-badge">{patient.gender}</span>
                      </td>
                      <td className="medical-conditions">
                        <span
                          className="conditions-text"
                          title={patient.medical_conditions}
                        >
                          {patient.medical_conditions || "None"}
                        </span>
                      </td>
                      <td className="vital-cell">
                        <div
                          className={`vital-value vital-${getVitalStatus(
                            patient.heart_rate,
                            "heart_rate"
                          )}`}
                        >
                          <span className="value">
                            {patient.heart_rate || "--"}
                          </span>
                          {patient.heart_rate && (
                            <span className="unit">bpm</span>
                          )}
                        </div>
                      </td>
                      <td className="vital-cell">
                        <div
                          className={`vital-value vital-${getVitalStatus(
                            patient.oxygen_level,
                            "oxygen_level"
                          )}`}
                        >
                          <span className="value">
                            {patient.oxygen_level || "--"}
                          </span>
                          {patient.oxygen_level && (
                            <span className="unit">%</span>
                          )}
                        </div>
                      </td>
                      <td className="last-reading">
                        <span className="reading-time">
                          {formatLastReading(patient.last_reading)}
                        </span>
                      </td>
                      <td className="status-cell">
                        <span
                          className={`status-badge status-${patient.connection_status.toLowerCase()}`}
                        >
                          <span className="status-dot"></span>
                          {patient.connection_status}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <div className="action-buttons">
                          <button
                            onClick={() => handleEditPatient(patient)}
                            className="action-btn action-btn--edit"
                            title="Edit Patient"
                          >
                            <span className="material-symbols-rounded">
                              edit
                            </span>
                          </button>
                          <button
                            onClick={() => handleDeletePatient(patient)}
                            className="action-btn action-btn--delete"
                            title="Delete Patient"
                          >
                            <span className="material-symbols-rounded">
                              delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredAndSortedPatients.length === 0 && (
              <div className="no-results">
                <span className="material-symbols-rounded">search_off</span>
                <h3>No patients match your search</h3>
                <p>Try adjusting your search terms or filters</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div
            className="modal delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="modal-header flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-rounded text-red-500 text-2xl">
                  warning
                </span>
                <h3 className="text-lg font-semibold text-gray-800">
                  Confirm Deletion
                </h3>
              </div>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="modal-close text-gray-500 hover:text-gray-800"
                type="button"
              >
                <span className="material-symbols-rounded">close</span>
              </button>
            </div>

            {/* Body */}
            <div className="modal-body mt-4 space-y-4">
              <p className="text-gray-700">
                Are you sure you want to delete patient{" "}
                <strong>{deleteConfirm.name}</strong> (ID:{" "}
                {deleteConfirm.patient_id})?
              </p>

              <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                <span className="material-symbols-rounded text-yellow-600">
                  info
                </span>
                <span>
                  This will permanently delete all associated telemetry data and
                  alerts. <br />
                  <strong>This action cannot be undone.</strong>
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="modal-footer mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 text-gray-700"
                type="button"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white flex items-center gap-2"
                type="button"
              >
                <span className="material-symbols-rounded">delete_forever</span>
                Delete Patient
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .patients-container {
          min-height: 100vh;
          background: var(--bg-0, #fafafa);
          padding: 32px;
          max-width: 1600px;
          margin: 0 auto;
        }

        /* Header Styles */
        .patients-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 32px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--border-1, #e5e5e5);
        }

        .page-title {
          font-size: 32px;
          font-weight: 700;
          margin: 0;
          color: var(--text-0, #1a1a1a);
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .patient-count {
          font-size: 24px;
          font-weight: 500;
          color: var(--text-2, #6b7280);
        }

        .page-subtitle {
          font-size: 16px;
          color: var(--text-2, #6b7280);
          margin: 8px 0 0 0;
        }

        /* Filter Styles */
        .patients-filters {
          display: flex;
          gap: 20px;
          margin-bottom: 24px;
          align-items: center;
        }

        .search-container {
          flex: 1;
          position: relative;
          max-width: 400px;
        }

        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-2, #6b7280);
          font-size: 20px;
        }

        .search-input {
          width: 100%;
          padding: 12px 16px 12px 48px;
          border: 1px solid var(--border-1, #e5e5e5);
          border-radius: 12px;
          font-size: 14px;
          background: white;
          transition: all 0.2s ease;
        }

        .search-input:focus {
          outline: none;
          border-color: var(--primary, #3b82f6);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .filter-select {
          padding: 12px 16px;
          border: 1px solid var(--border-1, #e5e5e5);
          border-radius: 12px;
          background: white;
          font-size: 14px;
          min-width: 140px;
          cursor: pointer;
        }

        /* Loading State */
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
          text-align: center;
        }

        .loading-spinner {
          margin-bottom: 24px;
        }

        .spinner {
          width: 48px;
          height: 48px;
          border: 4px solid var(--border-1, #e5e5e5);
          border-top: 4px solid var(--primary, #3b82f6);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        /* Empty State */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
          text-align: center;
          background: white;
          border-radius: 16px;
          border: 1px solid var(--border-1, #e5e5e5);
        }

        .empty-icon {
          width: 80px;
          height: 80px;
          background: var(--bg-2, #f3f4f6);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 24px;
        }

        .empty-icon .material-symbols-rounded {
          font-size: 40px;
          color: var(--text-2, #6b7280);
        }

        .empty-state h3 {
          font-size: 24px;
          font-weight: 600;
          margin: 0 0 8px 0;
          color: var(--text-0, #1a1a1a);
        }

        .empty-state p {
          font-size: 16px;
          color: var(--text-2, #6b7280);
          margin: 0 0 32px 0;
          max-width: 400px;
        }

        /* Table Styles */
        .table-container {
          background: white;
          border-radius: 16px;
          border: 1px solid var(--border-1, #e5e5e5);
          overflow: hidden;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .patients-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .patients-table thead {
          background: var(--bg-1, #f8fafc);
          border-bottom: 1px solid var(--border-1, #e5e5e5);
        }

        .patients-table th {
          padding: 16px 20px;
          text-align: left;
          font-weight: 600;
          color: var(--text-1, #374151);
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          position: relative;
        }

        .patients-table th.sortable {
          cursor: pointer;
          user-select: none;
          transition: background-color 0.2s ease;
        }

        .patients-table th.sortable:hover {
          background: var(--bg-2, #f1f5f9);
        }

        .th-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .sort-icon {
          font-size: 16px;
          color: var(--text-2, #9ca3af);
          opacity: 0;
          transition: opacity 0.2s ease;
        }

        .patients-table th.sortable:hover .sort-icon,
        .patients-table th.sorted-asc .sort-icon,
        .patients-table th.sorted-desc .sort-icon {
          opacity: 1;
        }

        .patients-table th.sorted-asc .sort-icon {
          transform: rotate(180deg);
          color: var(--primary, #3b82f6);
        }

        .patients-table th.sorted-desc .sort-icon {
          color: var(--primary, #3b82f6);
        }

        .patient-row {
          border-bottom: 1px solid var(--border-1, #e5e5e5);
          transition: background-color 0.2s ease;
        }

        .patient-row:hover {
          background: var(--bg-1, #f8fafc);
        }

        .patient-row:last-child {
          border-bottom: none;
        }

        .patients-table td {
          padding: 20px;
          vertical-align: middle;
        }

        /* Cell-specific styles */
        .patient-id {
          width: 120px;
        }

        .id-badge {
          display: inline-block;
          padding: 6px 12px;
          background: var(--bg-2, #f3f4f6);
          border-radius: 8px;
          font-family: var(--font-mono, "SF Mono", monospace);
          font-weight: 600;
          font-size: 12px;
          color: var(--primary, #3b82f6);
        }

        .patient-name {
          min-width: 180px;
        }

        .name-cell {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .name {
          font-weight: 600;
          color: var(--text-0, #1a1a1a);
        }

        .patient-age {
          width: 80px;
          text-align: center;
        }

        .gender-badge {
          display: inline-block;
          padding: 4px 10px;
          background: var(--bg-2, #f3f4f6);
          border-radius: 6px;
          font-size: 12px;
          font-weight: 500;
          color: var(--text-1, #6b7280);
        }

        .medical-conditions {
          max-width: 200px;
        }

        .conditions-text {
          display: block;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          color: var(--text-1, #6b7280);
        }

        .vital-cell {
          width: 120px;
          text-align: center;
        }

        .vital-value {
          display: inline-flex;
          align-items: baseline;
          gap: 4px;
          padding: 6px 12px;
          border-radius: 8px;
          font-weight: 600;
        }

        .vital-normal {
          background: rgba(34, 197, 94, 0.1);
          color: var(--success, #22c55e);
        }

        .vital-warning {
          background: rgba(245, 158, 11, 0.1);
          color: var(--warning, #f59e0b);
        }

        .vital-critical {
          background: rgba(239, 68, 68, 0.1);
          color: var(--danger, #ef4444);
        }

        .vital-unknown {
          background: var(--bg-2, #f3f4f6);
          color: var(--text-2, #9ca3af);
        }

        .vital-value .value {
          font-size: 14px;
        }

        .vital-value .unit {
          font-size: 11px;
          font-weight: 500;
          opacity: 0.7;
        }

        .last-reading {
          width: 140px;
        }

        .reading-time {
          font-size: 12px;
          color: var(--text-2, #6b7280);
        }

        .status-cell {
          width: 120px;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
        }

        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }

        .status-online {
          background: rgba(34, 197, 94, 0.1);
          color: var(--success, #22c55e);
        }

        .status-online .status-dot {
          background: var(--success, #22c55e);
        }

        .status-offline {
          background: rgba(156, 163, 175, 0.1);
          color: var(--text-2, #6b7280);
        }

        .status-offline .status-dot {
          background: var(--text-2, #6b7280);
        }

        .status-pending {
          background: rgba(245, 158, 11, 0.1);
          color: var(--warning, #f59e0b);
        }

        .status-pending .status-dot {
          background: var(--warning, #f59e0b);
        }

        .actions-cell {
          width: 120px;
        }

        .action-buttons {
          display: flex;
          gap: 8px;
          justify-content: center;
        }

        .action-btn {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          border: 1px solid;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .action-btn .material-symbols-rounded {
          font-size: 16px;
        }

        .action-btn--edit {
          border-color: rgba(59, 130, 246, 0.2);
          color: var(--primary, #3b82f6);
        }

        .action-btn--edit:hover {
          background: rgba(59, 130, 246, 0.05);
          border-color: var(--primary, #3b82f6);
        }

        .action-btn--delete {
          border-color: rgba(239, 68, 68, 0.2);
          color: var(--danger, #ef4444);
        }

        .action-btn--delete:hover {
          background: rgba(239, 68, 68, 0.05);
          border-color: var(--danger, #ef4444);
        }

        /* No Results */
        .no-results {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 60px 20px;
          text-align: center;
          color: var(--text-2, #6b7280);
        }

        .no-results .material-symbols-rounded {
          font-size: 48px;
          margin-bottom: 16px;
          opacity: 0.5;
        }

        .no-results h3 {
          font-size: 18px;
          margin: 0 0 8px 0;
          color: var(--text-1, #374151);
        }

        .no-results p {
          margin: 0;
          font-size: 14px;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
        }

        .modal {
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
          max-width: 500px;
          width: 100%;
          max-height: 90vh;
          overflow: hidden;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px 24px 0 24px;
        }

        .modal-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .danger-icon {
          color: var(--danger, #ef4444);
          font-size: 24px;
        }

        .modal-title h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
          color: var(--text-0, #1a1a1a);
        }

        .modal-close {
          width: 40px;
          height: 40px;
          border: none;
          background: none;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: var(--text-2, #6b7280);
          transition: all 0.2s ease;
        }

        .modal-close:hover {
          background: var(--bg-2, #f3f4f6);
          color: var(--text-0, #1a1a1a);
        }

        .modal-body {
          padding: 24px;
        }

        .delete-message {
          font-size: 16px;
          margin: 0 0 20px 0;
          color: var(--text-0, #1a1a1a);
        }

        .delete-warning {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          background: rgba(245, 158, 11, 0.1);
          border: 1px solid rgba(245, 158, 11, 0.2);
          border-radius: 8px;
          font-size: 14px;
          color: var(--warning, #f59e0b);
        }

        .delete-warning .material-symbols-rounded {
          font-size: 20px;
          margin-top: -2px;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding: 0 24px 24px 24px;
        }

        .btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          border: 1px solid;
          text-decoration: none;
        }

        .btn--primary {
          background: var(--primary, #3b82f6);
          border-color: var(--primary, #3b82f6);
          color: white;
        }

        .btn--primary:hover {
          background: var(--primary-dark, #2563eb);
          border-color: var(--primary-dark, #2563eb);
        }

        .btn--secondary {
          background: white;
          border-color: var(--border-1, #e5e5e5);
          color: var(--text-0, #1a1a1a);
        }

        .btn--secondary:hover {
          background: var(--bg-1, #f8fafc);
          border-color: var(--border-2, #d1d5db);
        }

        .btn--danger {
          background: var(--danger, #ef4444);
          border-color: var(--danger, #ef4444);
          color: white;
        }

        .btn--danger:hover {
          background: var(--danger-dark, #dc2626);
          border-color: var(--danger-dark, #dc2626);
        }

        .btn .material-symbols-rounded {
          font-size: 18px;
        }

        /* Form Container */
        .form-container {
          background: white;
          border-radius: 16px;
          border: 1px solid var(--border-1, #e5e5e5);
          padding: 32px;
        }

        /* Responsive Design */
        @media (max-width: 1200px) {
          .patients-container {
            padding: 24px;
          }

          .patients-filters {
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
          }

          .search-container {
            max-width: none;
          }
        }

        @media (max-width: 768px) {
          .patients-container {
            padding: 16px;
          }

          .patients-header {
            flex-direction: column;
            gap: 20px;
            align-items: stretch;
          }

          .page-title {
            font-size: 28px;
          }

          .patients-filters {
            gap: 12px;
          }

          .table-wrapper {
            border-radius: 12px;
          }

          .patients-table {
            font-size: 13px;
          }

          .patients-table th,
          .patients-table td {
            padding: 12px 8px;
          }

          .patients-table th {
            font-size: 11px;
          }

          /* Stack certain columns on mobile */
          .medical-conditions,
          .last-reading {
            display: none;
          }

          .action-buttons {
            flex-direction: column;
            gap: 4px;
          }

          .action-btn {
            width: 32px;
            height: 32px;
          }

          .modal {
            margin: 16px;
            max-width: none;
          }

          .modal-header,
          .modal-body,
          .modal-footer {
            padding: 20px;
          }

          .modal-footer {
            flex-direction: column-reverse;
            gap: 8px;
          }

          .btn {
            justify-content: center;
          }
        }

        @media (max-width: 480px) {
          .patients-table th:nth-child(4),
          .patients-table td:nth-child(4),
          .patients-table th:nth-child(5),
          .patients-table td:nth-child(5) {
            display: none;
          }

          .kpi-grid {
            grid-template-columns: 1fr;
          }

          .vital-cell {
            width: auto;
          }
        }

        /* Print Styles */
        @media print {
          .patients-filters,
          .header-actions,
          .action-buttons,
          .modal-overlay {
            display: none !important;
          }

          .patients-container {
            padding: 0;
            background: white;
          }

          .table-container {
            border: 1px solid #000;
            box-shadow: none;
          }

          .patients-table {
            font-size: 12px;
          }
        }

        /* Focus styles for accessibility */
        .search-input:focus,
        .filter-select:focus,
        .btn:focus,
        .action-btn:focus,
        .modal-close:focus {
          outline: 2px solid var(--primary, #3b82f6);
          outline-offset: 2px;
        }

        /* High contrast mode support */
        @media (prefers-contrast: high) {
          .patients-table {
            border: 2px solid;
          }

          .patient-row {
            border-bottom: 1px solid;
          }

          .vital-value,
          .status-badge,
          .id-badge {
            border: 1px solid;
          }
        }

        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }

          .spinner {
            animation: none;
            border-top-color: transparent;
          }
        }
      `}</style>
    </div>
  );
};

export default PatientsView;
