const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

// Send email notification
const sendEmail = async (to, subject, html) => {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('Email configuration not set. Skipping email send.');
      return;
    }

    const transporter = createTransporter();
    const fromEmail = process.env.FROM_EMAIL || process.env.SMTP_USER;

    const mailOptions = {
      from: `"Taskify" <${fromEmail}>`,
      to,
      subject,
      html,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

// Send task assignment email
const sendTaskAssignmentEmail = async (user, task, assigner) => {
  const subject = `New Task Assignment: ${task.summary}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3B82F6;">New Task Assigned</h2>
      <p>Hello ${user.firstName},</p>
      <p>You have been assigned a new task by <strong>${assigner.firstName} ${assigner.lastName}</strong>.</p>
      
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">${task.summary}</h3>
        <p><strong>Description:</strong> ${task.description}</p>
        <p><strong>Priority:</strong> ${task.priority}</p>
        <p><strong>Start Date:</strong> ${new Date(task.startDate).toLocaleDateString()}</p>
        <p><strong>Due Date:</strong> ${new Date(task.dueDate).toLocaleDateString()}</p>
      </div>
      
      <p>Please log in to Taskify to view and manage your task.</p>
      <p style="color: #6b7280; font-size: 12px;">This is an automated email from Taskify.</p>
    </div>
  `;

  await sendEmail(user.email, subject, html);
};

// Send group assignment email
const sendGroupAssignmentEmail = async (user, project, addedBy) => {
  const subject = `Added to Project: ${project.title}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3B82F6;">Added to Project</h2>
      <p>Hello ${user.firstName},</p>
      <p>You have been added to the project <strong>${project.title}</strong> by <strong>${addedBy.firstName} ${addedBy.lastName}</strong>.</p>
      
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">${project.title}</h3>
        <p><strong>Description:</strong> ${project.description || 'No description'}</p>
        <p><strong>Role:</strong> Member</p>
      </div>
      
      <p>Please log in to Taskify to view the project and start collaborating.</p>
      <p style="color: #6b7280; font-size: 12px;">This is an automated email from Taskify.</p>
    </div>
  `;

  await sendEmail(user.email, subject, html);
};

// Send task deadline reminder email
const sendDeadlineReminderEmail = async (user, task) => {
  const daysUntilDue = Math.ceil((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
  const urgency = daysUntilDue <= 1 ? 'URGENT' : daysUntilDue <= 3 ? 'Upcoming' : 'Reminder';
  const subject = `${urgency}: Task Deadline Approaching - ${task.summary}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: ${daysUntilDue <= 1 ? '#EF4444' : '#F59E0B'};">${urgency}: Task Deadline</h2>
      <p>Hello ${user.firstName},</p>
      <p>This is a reminder that your task is due in <strong>${daysUntilDue} day(s)</strong>.</p>
      
      <div style="background: ${daysUntilDue <= 1 ? '#FEE2E2' : '#FEF3C7'}; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">${task.summary}</h3>
        <p><strong>Description:</strong> ${task.description}</p>
        <p><strong>Priority:</strong> ${task.priority}</p>
        <p><strong>Current Status:</strong> ${task.status}</p>
        <p><strong>Due Date:</strong> ${new Date(task.dueDate).toLocaleDateString()}</p>
      </div>
      
      <p>Please ensure you complete this task before the deadline.</p>
      <p style="color: #6b7280; font-size: 12px;">This is an automated email from Taskify.</p>
    </div>
  `;

  await sendEmail(user.email, subject, html);
};

module.exports = {
  sendEmail,
  sendTaskAssignmentEmail,
  sendGroupAssignmentEmail,
  sendDeadlineReminderEmail,
};
