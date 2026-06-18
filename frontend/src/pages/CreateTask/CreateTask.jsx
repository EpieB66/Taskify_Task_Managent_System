import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiChevronDown, FiCalendar } from "react-icons/fi";
import { taskAPI } from "../../services/api";
import "./style/CreateTask.css";

const CreateTask = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    summary: "",
    description: "",
    status: "TO DO",
    priority: "",
    startDate: "",
    dueDate: "",
  });

  const { create } = taskAPI;

  const statusOptions = ["TO DO", "IN PROGRESS"];
  const priorityOptions = ["HIGH", "MEDIUM", "LOW"];

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "summary" && value.length > 20) {
      return;
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (
      !formData.summary ||
      !formData.description ||
      !formData.priority ||
      !formData.startDate ||
      !formData.dueDate
    ) {
      toast.error("All fields are required");
      return;
    }

    setLoading(true);

    try {
      await create(formData);
      toast.success("Task created successfully!");
      navigate("/tasks");
    } catch (error) {
      console.error("Create task error:", error);
      console.error("Error response:", error.response);
      console.error("Error data:", error.response?.data);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to create task",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-task-page">
      <div className="page-header">
        <h1 className="page-title">Create New Task</h1>
        <p className="page-subtitle">
          Fill in the details to create a new task
        </p>
      </div>

      <form className="task-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Status</label>
            <div className="select-wrapper">
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="form-select"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <FiChevronDown className="select-icon" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Priority *</label>
            <div className="select-wrapper">
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                required
                className="form-select"
              >
                <option value="">Select Priority</option>
                {priorityOptions.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
              <FiChevronDown className="select-icon" />
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            Summary *{" "}
            <span className="char-count">({formData.summary.length}/20)</span>
          </label>
          <input
            type="text"
            name="summary"
            placeholder="Brief task summary (max 20 characters)"
            value={formData.summary}
            onChange={handleChange}
            maxLength={20}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description *</label>
          <textarea
            name="description"
            placeholder="Detailed description of the task"
            value={formData.description}
            onChange={handleChange}
            required
            rows={5}
            className="form-textarea"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Start Date *</label>
            <div className="date-wrapper">
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
                className="form-input date-input"
              />
              <FiCalendar className="date-icon" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Due Date *</label>
            <div className="date-wrapper">
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                required
                min={formData.startDate}
                className="form-input date-input"
              />
              <FiCalendar className="date-icon" />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="submit-btn gradient-bg"
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Task"}
        </button>
      </form>
    </div>
  );
};

export default CreateTask;
