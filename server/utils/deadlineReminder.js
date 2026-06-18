const cron = require('node-cron');
const Task = require('../models/Task');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { sendDeadlineReminderEmail } = require('./emailService');

// Check for tasks due in 1, 3, and 7 days
const checkDeadlines = async () => {
  try {
    console.log('Running deadline reminder check...');
    
    const now = new Date();
    const oneDayLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Find tasks due in 1 day (not DONE)
    const tasksDueIn1Day = await Task.find({
      dueDate: {
        $gte: now,
        $lt: oneDayLater
      },
      status: { $ne: 'DONE' }
    }).populate('assignedTo', 'firstName lastName email settings');

    // Find tasks due in 3 days (not DONE)
    const tasksDueIn3Days = await Task.find({
      dueDate: {
        $gte: oneDayLater,
        $lt: threeDaysLater
      },
      status: { $ne: 'DONE' }
    }).populate('assignedTo', 'firstName lastName email settings');

    // Find tasks due in 7 days (not DONE)
    const tasksDueIn7Days = await Task.find({
      dueDate: {
        $gte: threeDaysLater,
        $lt: sevenDaysLater
      },
      status: { $ne: 'DONE' }
    }).populate('assignedTo', 'firstName lastName email settings');

    // Process tasks due in 1 day
    for (const task of tasksDueIn1Day) {
      for (const assignee of task.assignedTo) {
        if (assignee.settings?.deadlineNotifications) {
          // Create notification
          await Notification.create({
            recipient: assignee._id,
            sender: assignee._id, // System notification
            type: 'task_deadline',
            task: task._id,
            message: `URGENT: Your task "${task.summary}" is due tomorrow!`,
          });

          // Send email
          await sendDeadlineReminderEmail(assignee, task);
        }
      }
    }

    // Process tasks due in 3 days
    for (const task of tasksDueIn3Days) {
      for (const assignee of task.assignedTo) {
        if (assignee.settings?.deadlineNotifications) {
          // Create notification
          await Notification.create({
            recipient: assignee._id,
            sender: assignee._id, // System notification
            type: 'task_reminder',
            task: task._id,
            message: `Reminder: Your task "${task.summary}" is due in 3 days`,
          });

          // Send email
          await sendDeadlineReminderEmail(assignee, task);
        }
      }
    }

    // Process tasks due in 7 days
    for (const task of tasksDueIn7Days) {
      for (const assignee of task.assignedTo) {
        if (assignee.settings?.deadlineNotifications) {
          // Create notification
          await Notification.create({
            recipient: assignee._id,
            sender: assignee._id, // System notification
            type: 'task_reminder',
            task: task._id,
            message: `Your task "${task.summary}" is due in 7 days`,
          });

          // Send email
          await sendDeadlineReminderEmail(assignee, task);
        }
      }
    }

    console.log('Deadline reminder check completed.');
  } catch (error) {
    console.error('Error in deadline reminder check:', error);
  }
};

// Schedule the job to run every day at 9 AM
const startDeadlineReminder = () => {
  // Run every day at 9:00 AM
  cron.schedule('0 9 * * *', checkDeadlines);
  console.log('Deadline reminder scheduler started. Runs daily at 9:00 AM.');
};

module.exports = { startDeadlineReminder, checkDeadlines };
