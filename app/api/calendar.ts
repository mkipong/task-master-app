// Google Calendar sync API handler
import { google } from 'googleapis';

export async function syncTaskToCalendar(task: any, accessToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI
  );

  oauth2Client.setCredentials({ access_token: accessToken });
  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  const event = await calendar.events.insert({
    calendarId: 'primary',
    requestBody: {
      summary: task.title,
      description: task.description || '',
      start: { dateTime: task.due_date, timeZone: 'UTC' },
      end: { dateTime: new Date(new Date(task.due_date).getTime() + 3600000).toISOString(), timeZone: 'UTC' },
    },
  });

  return event.data;
}

export async function getCalendarEvents(accessToken: string, timeMin: string, timeMax: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI
  );

  oauth2Client.setCredentials({ access_token: accessToken });
  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  const events = await calendar.events.list({
    calendarId: 'primary',
    timeMin,
    timeMax,
    maxResults: 100,
  });

  return events.data.items || [];
}
