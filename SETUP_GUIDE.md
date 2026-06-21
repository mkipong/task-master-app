# Task Master EA - Setup & Deployment Guide

## Overview
Task Master EA is a production-ready task management application built for Executive Assistants. It features:
- ✅ Multi-context task tracking (PNGOPRA, University, EmKay, Personal)
- ✅ Google Calendar two-way sync
- ✅ Overdue-first dashboard with multiple views (Kanban, List, Calendar, Dashboard)
- ✅ Email + Slack notifications
- ✅ Mobile + web responsive design
- ✅ Built with Next.js, Supabase, deployed on Vercel

---

## 1. Prerequisites

**You'll need:**
- Node.js 18+ (from nodejs.org)
- Git (for version control)
- A Supabase account (free at supabase.com)
- A Vercel account (free at vercel.com)
- Google API credentials (from Google Cloud Console)
- (Optional) Slack bot token
- (Optional) SendGrid API key for email

---

## 2. Local Setup (Development)

### Step 1: Clone/Download the Project
```bash
cd /path/to/your/workspace
git clone <your-repo-url> task-master-ea
cd task-master-ea
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Set Up Environment Variables
Copy `.env.local` and fill in your credentials:

```bash
cp .env.local .env.local.example
# Edit .env.local with your actual credentials
```

**Required:**
- `NEXT_PUBLIC_SUPABASE_URL` - From Supabase dashboard
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - From Supabase dashboard
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` - From Google Cloud Console
- `GOOGLE_CLIENT_SECRET` - From Google Cloud Console
- `NEXT_PUBLIC_GOOGLE_REDIRECT_URI` - Your local redirect URI

### Step 4: Set Up Supabase Database

1. Go to **supabase.com** → Create a new project
2. Run these SQL commands in the SQL editor:

```sql
-- Create tasks table
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  context VARCHAR(50) CHECK (context IN ('PNGOPRA', 'University', 'EmKay', 'Personal')),
  priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  status VARCHAR(20) CHECK (status IN ('todo', 'in_progress', 'blocked', 'done')),
  due_date TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  calendar_event_id VARCHAR(255),
  assigned_to VARCHAR(255),
  estimated_hours DECIMAL(5,2),
  completed_at TIMESTAMP,
  CONSTRAINT tasks_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);

-- Create calendar_syncs table
CREATE TABLE calendar_syncs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID NOT NULL,
  event_id VARCHAR(255) NOT NULL,
  synced_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT calendar_syncs_task_id_fkey FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_context ON tasks(context);
CREATE INDEX idx_calendar_syncs_task_id ON calendar_syncs(task_id);
```

3. Enable Row-Level Security (RLS):
   - Go to **Authentication** → Policies
   - Add policy: Users can only see their own tasks

### Step 5: Set Up Google OAuth

1. Go to **Google Cloud Console** (console.cloud.google.com)
2. Create a new project
3. Enable **Google Calendar API**
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (development)
   - `https://yourdomain.vercel.app/api/auth/callback/google` (production)

6. Copy your Client ID and Client Secret into `.env.local`

### Step 6: Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` in your browser.

---

## 3. Deployment to Vercel

### Step 1: Push to GitHub
```bash
git add .
git commit -m "Initial commit: Task Master EA"
git push origin main
```

### Step 2: Deploy to Vercel
1. Go to **vercel.com** → Import Project
2. Select your GitHub repository
3. Add environment variables (from your `.env.local`):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `NEXT_PUBLIC_GOOGLE_REDIRECT_URI` (use your Vercel domain)

4. Click **Deploy**

### Step 3: Update Google OAuth
Update your Google Cloud OAuth credentials with the production redirect URI:
- `https://<your-vercel-domain>/api/auth/callback/google`

---

## 4. Key Features & Usage

### Dashboard View
- **Overdue Column**: Tasks past their due date (shown first)
- **Context Widgets**: Progress bars for each context (PNGOPRA, Uni, EmKay, Personal)
- **Critical Tasks**: Highlighted in red

### Kanban View
Drag-and-drop tasks across columns:
- To Do → In Progress → Blocked → Done

### List View
Sortable table with filters by:
- Context
- Priority
- Status
- Due date

### Calendar View
Visual representation of tasks on their due dates

---

## 5. Google Calendar Integration

### Two-Way Sync
When you create/update a task:
1. App auto-creates a Google Calendar event
2. Recurring sync updates both systems
3. Completed tasks are archived in Calendar

### Sync Frequency
- Automatic on task creation/update
- Manual sync available via button

---

## 6. Notifications

### Email Notifications
Daily digest + urgent alerts (if SendGrid configured)

### Slack Notifications
- Overdue reminders
- Task assignments
- Daily briefing
(Requires Slack bot token)

### In-App Alerts
- Overdue alerts appear on login
- Critical task banners
- Real-time updates

---

## 7. Database Backup & Maintenance

### Regular Backups
Supabase automatically backs up your data. To export:
1. Go to **Supabase Dashboard** → Backups
2. Click **Download**

### Monitoring
Check performance in **Supabase** → **Logs** → **Database**

---

## 8. Troubleshooting

### "Tasks not loading"
- Check Supabase connection string in `.env.local`
- Verify Row-Level Security policies
- Check browser console for errors

### "Google Calendar not syncing"
- Verify Google OAuth credentials
- Check that refresh token is valid
- Review Calendar API quota in Google Cloud

### "Slack notifications not working"
- Verify bot token in environment
- Check Slack workspace permissions
- Review API quota

---

## 9. Architecture Overview

```
task-master-ea/
├── app/
│   ├── components/       # React components
│   ├── api/             # API routes
│   ├── lib/             # Utilities (Supabase, Google Calendar)
│   ├── store/           # Zustand state management
│   ├── hooks/           # Custom React hooks
│   ├── page.tsx         # Main page
│   └── globals.css      # Tailwind styles
├── public/              # Static assets
├── package.json         # Dependencies
├── next.config.js       # Next.js config
├── tailwind.config.js   # Tailwind config
└── tsconfig.json        # TypeScript config
```

**Tech Stack:**
- **Frontend**: Next.js 14, React 18, TypeScript
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase
- **Authentication**: Google OAuth
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **Deployment**: Vercel
- **Notifications**: Email (SendGrid), Slack API

---

## 10. Development Tips

### Adding New Features
1. Create component in `app/components/`
2. Add state to Zustand store if needed
3. Wire up API calls
4. Style with Tailwind

### Debugging
```bash
# Enable verbose logging
DEBUG=* npm run dev

# Check Supabase logs
# Go to Supabase Dashboard → Logs
```

### Performance Optimization
- Use pagination for large task lists
- Implement virtual scrolling for 1000+ tasks
- Cache Google Calendar data

---

## 11. Support & Next Steps

### Immediate Actions:
1. ✅ Set up Supabase project
2. ✅ Configure Google OAuth
3. ✅ Deploy to Vercel
4. ✅ Invite team members

### Future Enhancements:
- [ ] Add time tracking
- [ ] Create dashboard analytics
- [ ] Implement recurring tasks
- [ ] Add file attachments
- [ ] Build mobile app (React Native)

---

## Contact & Credits

Built for Moira at PNGOPRA
Version: 1.0.0
Last Updated: June 2026

