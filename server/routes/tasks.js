const express      = require('express');
const router       = express.Router();
const Task         = require('../models/Task');
const History      = require('../models/History');
const Notification = require('../models/Notification');
const Message      = require('../models/Message');
const Project      = require('../models/Project');
const User         = require('../models/User');
const Assignment   = require('../models/Assignment');
const { protect }  = require('../middleware/auth');
const { sendTaskAssignmentEmail } = require('../utils/emailService');

// ── GET /api/tasks/tasks ─────────────────────────────────────────────────────
router.get('/tasks', protect, async (req, res) => {
  try {
    const { status, priority, sort } = req.query;
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Build base query — user must be creator OR assignee
    const query = {
      $and: [
        { $or: [{ creator: req.user._id }, { assignedTo: req.user._id }] },
        { $or: [{ status: { $ne: 'DONE' } }, { status: 'DONE', doneAt: { $gte: oneDayAgo } }] },
      ]
    };

    if (status && status !== 'all' && status !== 'DONE') query.$and.push({ status });
    if (priority && priority !== 'all')                   query.$and.push({ priority });

    const sortOption =
      sort === 'dueDate'  ? { dueDate: 1 }    :
      sort === 'priority' ? { priority: -1 }  :
                            { createdAt: -1 };

    const tasks = await Task.find(query)
      .populate('creator',    'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email job profileImage')
      .sort(sortOption);

    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ── GET /api/tasks/:id ───────────────────────────────────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('creator',    'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email job profileImage');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ── POST /api/tasks/create ───────────────────────────────────────────────────
router.post('/create', protect, async (req, res) => {
  try {
    const { summary, description, status, priority, startDate, dueDate } = req.body;
    if (!summary || !description || !priority || !startDate || !dueDate)
      return res.status(400).json({ message: 'All fields are required' });
    if (summary.length > 20)
      return res.status(400).json({ message: 'Summary cannot exceed 20 characters' });

    const task = await Task.create({
      summary, description, priority, startDate, dueDate,
      status:  status || 'TO DO',
      creator: req.user._id,
    });

    const populated = await Task.findById(task._id)
      .populate('creator', 'firstName lastName email');
    res.status(201).json(populated);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ── PUT /api/tasks/update/:id ────────────────────────────────────────────────
router.put('/update/:id', protect, async (req, res) => {
  try {
    const { description, dueDate, status } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const isCreator  = task.creator.toString()    === req.user._id.toString();
    const isAssigned = task.assignedTo.some(id => id.toString() === req.user._id.toString());
    if (!isCreator && !isAssigned)
      return res.status(403).json({ message: 'Not authorized to update this task' });

    if (description) task.description = description;
    if (dueDate)     task.dueDate     = dueDate;

    if (status) {
      const prev   = task.status;
      task.status  = status;

      // Mark doneAt when first set to DONE
      if (status === 'DONE' && prev !== 'DONE') {
        task.doneAt = new Date();
        await History.create({
          task: {
            summary:     task.summary,
            description: task.description,
            status:      'DONE',
            priority:    task.priority,
            startDate:   task.startDate,
            dueDate:     task.dueDate,
            assignedTo:  task.assignedTo,
          },
          originalTaskId: task._id,
          user: req.user._id,
        });

        // Notify project lead (or task creator if no project) when task is marked as DONE
        console.log('=== TASK COMPLETED NOTIFICATION DEBUG ===');
        console.log('Task marked as DONE, checking for notification recipient');
        console.log('Task projectId:', task.projectId);
        console.log('Task creator:', task.creator);
        console.log('Task assignedTo:', task.assignedTo);
        console.log('Current user (req.user):', req.user._id, req.user.firstName, req.user.lastName);
        
        let notificationRecipient = null;
        let recipientType = '';

        try {
          if (task.projectId) {
            console.log('Task has projectId, finding project...');
            const project = await Project.findById(task.projectId);
            console.log('Project found:', project ? 'yes' : 'no');
            console.log('Project lead:', project?.projectLead);
            
            if (project && project.projectLead) {
              console.log('Project has projectLead, using as recipient');
              notificationRecipient = project.projectLead;
              recipientType = 'project lead';
            } else {
              console.log('Project or projectLead not found, falling back to task creator');
              notificationRecipient = task.creator;
              recipientType = 'task creator';
            }
          } else {
            console.log('Task does not have a projectId, using task creator as recipient');
            notificationRecipient = task.creator;
            recipientType = 'task creator';
          }

          console.log('Final notification recipient:', notificationRecipient);
          console.log('Recipient type:', recipientType);

          // Don't notify if the person marking as DONE is the same as the recipient
          if (notificationRecipient && notificationRecipient.toString() !== req.user._id.toString()) {
            console.log(`Creating notification for ${recipientType}:`, notificationRecipient);
            
            const notificationData = {
              recipient: notificationRecipient,
              sender: req.user._id,
              type: 'task_completed',
              task: task._id,
              message: `${req.user.firstName} ${req.user.lastName} marked the task "${task.summary}" as DONE`,
            };
            console.log('Notification data:', notificationData);
            
            const notification = await Notification.create(notificationData);
            console.log('Notification created successfully with ID:', notification._id);

            // Emit socket event to notify recipient in real-time
            if (req.app.get('io')) {
              console.log('Emitting socket event to user:', notificationRecipient);
              req.app.get('io').to(`user_${notificationRecipient}`).emit('notification', {
                type: 'task_completed',
                message: `${req.user.firstName} ${req.user.lastName} marked the task "${task.summary}" as DONE`,
                taskId: task._id,
              });
            } else {
              console.log('Socket IO not available');
            }
          } else {
            console.log('Notification recipient is the same as the user marking as DONE, skipping notification');
          }
        } catch (error) {
          console.error('ERROR creating notification:', error);
        }
        console.log('=== END NOTIFICATION DEBUG ===');
      }

      // Clear doneAt if moved back from DONE
      if (prev === 'DONE' && status !== 'DONE') {
        task.doneAt = null;
      }
    }

    await task.save();
    const populated = await Task.findById(task._id)
      .populate('creator',    'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email job profileImage');
    res.json(populated);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ── PUT /api/tasks/assign/:id ────────────────────────────────────────────────
router.put('/assign/:id', protect, async (req, res) => {
  try {
    const { assignedTo, projectId } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (task.creator.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Only the task creator can assign collaborators' });

    // Find newly assigned members (not previously assigned)
    const previouslyAssigned = task.assignedTo.map(id => id.toString());
    const newlyAssigned = (assignedTo || []).filter(id => !previouslyAssigned.includes(id.toString()));

    task.assignedTo = assignedTo;
    if (projectId) task.projectId = projectId;
    await task.save();

    const populated = await Task.findById(task._id)
      .populate('creator',    'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email job profileImage');

    const lead = populated.creator;

    // ── For each newly assigned member: create notification + group chat message + assignment record ──
    if (newlyAssigned.length > 0) {
      // Find the project this task belongs to (use provided projectId or task's projectId)
      const resolvedProjectId = projectId || task.projectId;
      const project = resolvedProjectId
        ? await Project.findById(resolvedProjectId)
        : null;

      for (const memberId of newlyAssigned) {
        const memberUser = await User.findById(memberId);
        
        // 1. Save a notification for the member
        await Notification.create({
          recipient: memberId,
          sender:    req.user._id,
          type:      'task_assigned',
          task:      task._id,
          message:   `${lead.firstName} ${lead.lastName} assigned you a task: "${task.summary}"`,
        });

        // 2. Emit socket event to notify the member in real-time
        if (req.app.get('io')) {
          req.app.get('io').to(`user_${memberId}`).emit('notification', {
            type:    'task_assigned',
            message: `${lead.firstName} ${lead.lastName} assigned you: "${task.summary}"`,
            taskId:  task._id,
          });
        }

        // 3. Send email notification if user has email notifications enabled
        if (memberUser && memberUser.settings?.emailNotifications) {
          await sendTaskAssignmentEmail(memberUser, task, lead);
        }

        // 4. Create assignment record for analytics
        await Assignment.create({
          task: {
            summary: task.summary,
            description: task.description,
            status: task.status,
            priority: task.priority,
            startDate: task.startDate,
            dueDate: task.dueDate,
            assignedTo: task.assignedTo,
          },
          originalTaskId: task._id,
          assignedTo: memberId,
          assignedBy: req.user._id,
        });
      }
    }

    // ── Always post a system message in the group chat when task is assigned ──
    const resolvedProjectId = projectId || task.projectId;
    console.log('=== SYSTEM MESSAGE DEBUG ===');
    console.log('Task ID:', task._id);
    console.log('Task projectId from body:', projectId);
    console.log('Task projectId from task:', task.projectId);
    console.log('Resolved projectId:', resolvedProjectId);
    
    const project = resolvedProjectId
      ? await Project.findById(resolvedProjectId)
      : null;
    
    console.log('Project found:', project ? 'yes' : 'no');
    console.log('==========================');

    if (project) {
      const assigneeNames = populated.assignedTo
        .map(u => `${u.firstName} ${u.lastName}`)
        .join(', ');

      console.log('Creating system message in room:', String(project._id));
      console.log('Assignee names:', assigneeNames);

      const chatMessage = await Message.create({
        sender:   req.user._id,
        receiver: null,
        roomId:   String(project._id),
        content:  `📋 Task assigned: "${task.summary}" → ${assigneeNames} (Due: ${new Date(task.dueDate).toDateString()})`,
        isSystemMessage: true,
      });

      console.log('System message created with ID:', chatMessage._id);

      // Broadcast to everyone in the group chat room
      if (req.app.get('io')) {
        const msgPopulated = await Message.findById(chatMessage._id)
          .populate('sender', 'firstName lastName');
        req.app.get('io')
          .to(String(project._id))
          .emit('receive_message', { ...msgPopulated.toObject(), roomId: String(project._id) });
        console.log('Socket event emitted to room:', String(project._id));
      } else {
        console.log('Socket IO not available');
      }
    } else {
      console.log('No project found - skipping system message creation');
    }

    res.json(populated);
  } catch (error) {
    console.error('Assign task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ── DELETE /api/tasks/delete/:id ─────────────────────────────────────────────
router.delete('/delete/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const isCreator  = task.creator.toString()    === req.user._id.toString();
    const isAssigned = task.assignedTo.some(id => id.toString() === req.user._id.toString());
    if (!isCreator && !isAssigned)
      return res.status(403).json({ message: 'Not authorized to delete this task' });

    await task.deleteOne();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ── GET /api/tasks/calendar/:date ────────────────────────────────────────────
// Returns tasks due on the given date for the current user (creator or assignee).
// Auto-deletes any DONE tasks whose 24-hour window has passed.
router.get('/calendar/:date', protect, async (req, res) => {
  try {
    const date       = new Date(req.params.date);
    const startOfDay = new Date(date); startOfDay.setHours(0, 0, 0, 0);
    const endOfDay   = new Date(date); endOfDay.setHours(23, 59, 59, 999);
    const oneDayAgo  = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Auto-delete DONE tasks older than 24 h (only tasks the user can see)
    await Task.deleteMany({
      $or:    [{ creator: req.user._id }, { assignedTo: req.user._id }],
      status: 'DONE',
      doneAt: { $lte: oneDayAgo },
    });

    // Fetch tasks due on this date that the user can see, excluding expired DONE tasks
    const tasks = await Task.find({
      $and: [
        { $or: [{ creator: req.user._id }, { assignedTo: req.user._id }] },
        { dueDate: { $gte: startOfDay, $lte: endOfDay } },
        { $or: [{ status: { $ne: 'DONE' } }, { status: 'DONE', doneAt: { $gte: oneDayAgo } }] },
      ]
    })
      .populate('creator',    'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email');

    res.json(tasks);
  } catch (error) {
    console.error('Get calendar tasks error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;