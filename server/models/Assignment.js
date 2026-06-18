const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  task: {
    summary: String,
    description: String,
    status: String,
    priority: String,
    startDate: Date,
    dueDate: Date,
    assignedTo: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  originalTaskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Assignment', assignmentSchema);
