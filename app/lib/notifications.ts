import nodemailer from 'nodemailer';
import { WebClient } from '@slack/web-api';

// Email Notification
export async function sendEmailNotification(
  email: string,
  subject: string,
  tasks: any[]
) {
  try {
    const transporter = nodemailer.createTransport({
      service: 'SendGrid',
      auth: {
        user: 'apikey',
        pass: process.env.SENDGRID_API_KEY,
      },
    });

    const tasksList = tasks
      .map(
        (t) => `
      <li>
        <strong>${t.title}</strong> (${t.context})
        <br/>Priority: ${t.priority} | Due: ${new Date(t.due_date).toLocaleDateString()}
      </li>
    `
      )
      .join('');

    const html = `
      <h2>Task Master - Daily Briefing</h2>
      <p>You have ${tasks.length} tasks requiring attention:</p>
      <ul>${tasksList}</ul>
      <p><a href="https://taskmaster.vercel.app">View in App</a></p>
    `;

    await transporter.sendMail({
      from: process.env.NOTIFICATION_EMAIL,
      to: email,
      subject,
      html,
    });

    console.log(`Email sent to ${email}`);
  } catch (error) {
    console.error('Email notification failed:', error);
  }
}

// Slack Notification
export async function sendSlackNotification(
  channelId: string,
  message: string,
  tasks: any[]
) {
  try {
    const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

    const blocks = [
      {
        type: 'section',
        text: { type: 'mrkdwn', text: message },
      },
      {
        type: 'divider',
      },
      ...tasks.map((t) => ({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*${t.title}* (${t.context})\nPriority: ${t.priority} | Due: ${new Date(t.due_date).toLocaleDateString()}`,
        },
      })),
    ];

    await slack.chat.postMessage({
      channel: channelId,
      blocks,
    });

    console.log('Slack notification sent');
  } catch (error) {
    console.error('Slack notification failed:', error);
  }
}

// Daily Briefing
export async function sendDailyBriefing(userId: string, email: string, tasks: any[]) {
  const overdue = tasks.filter((t) => new Date(t.due_date) < new Date() && t.status !== 'done');
  const today = tasks.filter((t) => new Date(t.due_date).toDateString() === new Date().toDateString());
  const upcoming = tasks.filter((t) => {
    const daysUntil = Math.ceil((new Date(t.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysUntil > 0 && daysUntil <= 7;
  });

  let message = '📋 *Task Master Daily Briefing*\n\n';

  if (overdue.length > 0) {
    message += `🚨 *${overdue.length} Overdue Task(s)* - Require immediate attention\n`;
  }

  if (today.length > 0) {
    message += `📌 *${today.length} Task(s) Due Today*\n`;
  }

  if (upcoming.length > 0) {
    message += `⏰ *${upcoming.length} Task(s) Due This Week*\n`;
  }

  // Send email
  await sendEmailNotification(email, 'Task Master - Daily Briefing', [
    ...overdue,
    ...today,
    ...upcoming,
  ]);

  // Send Slack (if configured)
  if (process.env.SLACK_BOT_TOKEN) {
    await sendSlackNotification(userId, message, [...overdue, ...today, ...upcoming]);
  }
}
