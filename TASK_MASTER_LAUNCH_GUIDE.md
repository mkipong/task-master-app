# 🚀 Task Master EA - Complete Launch Guide

## What You Have

A **production-ready task management web application** built specifically for Executive Assistants like you. This app solves your core problem: **tasks get lost across email, Slack, calendar invites, and in-person requests**.

**Features:**
- ✅ **Unified Dashboard**: All tasks from all sources in ONE place (PNGOPRA, University, EmKay, Personal)
- ✅ **Overdue-First Alert System**: Forgotten tasks are surfaced aggressively before they blow up
- ✅ **Google Calendar Sync**: Two-way integration (tasks ↔ calendar)
- ✅ **Multiple Views**: Dashboard (progress), Kanban (workflow), List (details), Calendar (dates)
- ✅ **Smart Notifications**: Email daily digest + Slack alerts + in-app banners
- ✅ **Mobile + Web**: Works on phone and desktop
- ✅ **Ready to Deploy**: Hosted on Vercel (free tier), backed by Supabase PostgreSQL

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Your Browser/Mobile                      │
│         (Task Master EA - Next.js React App)                │
└────────────────┬────────────────────────────────────────────┘
                 │
       ┌─────────┴──────────┬──────────────────┐
       │                    │                  │
┌──────▼─────────┐  ┌─────▼────────┐  ┌─────▼──────────┐
│    Vercel      │  │   Supabase   │  │  Google APIs   │
│   (Hosting)    │  │ (Database)   │  │  (Calendar)    │
└────────────────┘  └──────────────┘  └────────────────┘
       ↓                    ↓                   ↓
   Your Domain        PostgreSQL        Google Calendar
  *.vercel.app       + Real-time            + OAuth
```

**Tech Stack:**
- **Frontend**: Next.js 14 (React, TypeScript)
- **Database**: Supabase (PostgreSQL with real-time)
- **Hosting**: Vercel
- **Calendar**: Google Calendar API (two-way sync)
- **Notifications**: Email (SendGrid) + Slack Bot
- **State**: Zustand (client-side)
- **Styling**: Tailwind CSS

---

## Step-by-Step Deployment (30 minutes)

### **Phase 1: Get Your Free Accounts (5 min)**

1. **Vercel** (hosting)
   - Go to vercel.com
   - Sign up with GitHub
   - (Free tier included)

2. **Supabase** (database)
   - Go to supabase.com
   - Sign up with GitHub
   - Create a project (free tier, 500MB storage, plenty for you)

3. **Google Cloud** (Calendar API)
   - Go to console.cloud.google.com
   - Create new project
   - Enable Google Calendar API
   - Create OAuth 2.0 credentials

---

### **Phase 2: Configure Your Database (5 min)**

In your Supabase project:

1. Go to **SQL Editor** (left sidebar)
2. Copy and paste this SQL, then run it:

```sql
-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  context VARCHAR(50) NOT NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'medium',
  status VARCHAR(20) NOT NULL DEFAULT 'todo',
  due_date TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  calendar_event_id VARCHAR(255),
  assigned_to VARCHAR(255),
  estimated_hours DECIMAL(5,2),
  completed_at TIMESTAMP
);

-- Create calendar syncs table
CREATE TABLE IF NOT EXISTS calendar_syncs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID NOT NULL,
  event_id VARCHAR(255) NOT NULL,
  synced_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT fk_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- Create indexes for speed
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_context ON tasks(context);
```

3. Go to **Project Settings** → **API** and copy:
   - `Project URL` → This is your `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → This is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

### **Phase 3: Set Up Google OAuth (5 min)**

1. In **Google Cloud Console**:
   - Create new project (name it "Task Master EA")
   - Search for "Google Calendar API" and enable it
   - Go to **Credentials** → **Create OAuth 2.0 credentials** (Web application)

2. Under "Authorized redirect URIs", add:
   ```
   http://localhost:3000/api/auth/callback/google
   https://yourusername-task-master-ea.vercel.app/api/auth/callback/google
   ```
   (Replace `yourusername` with your Vercel username)

3. Copy:
   - **Client ID** → `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
   - **Client Secret** → `GOOGLE_CLIENT_SECRET`

---

### **Phase 4: Deploy to Vercel (10 min)**

**Option A: Using GitHub (Recommended)**

1. Fork this repository to your GitHub account
2. Go to vercel.com → Import Project
3. Select your forked repository
4. Click **Environment Variables**
5. Add these variables:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | From Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | From Supabase |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | From Google |
| `GOOGLE_CLIENT_SECRET` | From Google |
| `NEXT_PUBLIC_GOOGLE_REDIRECT_URI` | `https://yourname-task-master-ea.vercel.app/api/auth/callback/google` |

6. Click **Deploy** → Wait 2 minutes
7. Your app is live! 🎉

**Option B: Manual Upload**

1. Unzip `task-master-ea.zip`
2. Create `.env.local` with your credentials
3. Run `npm install`
4. Run `npm run build` (should complete without errors)
5. Push to GitHub and follow Option A

---

### **Phase 5: Test It Out (5 min)**

1. Visit your Vercel URL: `https://yourname-task-master-ea.vercel.app`
2. Click **Add Task**
3. Create your first task:
   - Title: "Test Task"
   - Context: "PNGOPRA"
   - Priority: "High"
   - Due Date: Tomorrow
4. Click **Create Task** ✅
5. Watch it appear in the dashboard

---

## Using Your App

### **Daily Workflow**

**Morning (3 minutes)**
1. Open your Task Master dashboard
2. Check the **Overdue** column (red alerts)
3. Check **Critical** tasks
4. Look at **Today's Tasks**

**During Day**
1. Email from Jenny Ramoi → Create task immediately
2. In-person request at PNGOPRA → Add task right then
3. Slack message about EmKay → Create task in context
4. University deadline reminder → Task appears in context

**Evening (2 minutes)**
1. Check off completed tasks
2. Update any "In Progress" to "Done"
3. Plan tomorrow's Top 3

---

### **The Dashboard Explained**

**Left Column: Overdue (RED ALERT)**
- These are your most critical items
- Tasks past due date are shown here first
- Fix these before anything else

**Main Area: Your Choice of 4 Views**

1. **Dashboard** (Default)
   - Shows progress for each context (PNGOPRA, Uni, EmKay, Personal)
   - Green progress bar shows completion %
   - Total tasks + completed tasks

2. **Kanban**
   - Drag tasks between columns: To Do → In Progress → Blocked → Done
   - Visual workflow management

3. **List**
   - Traditional table view
   - Sort by due date, priority, context
   - Best for bulk actions

4. **Calendar**
   - See all tasks on their due dates
   - Visual deadline management

---

### **Adding Tasks from Different Sources**

**Email from supervisor?**
1. Finish reading the email
2. Switch to Task Master
3. Click **Add Task**
4. Copy task title from email
5. Set context (PNGOPRA), priority, due date
6. Done!

**Slack message?**
Same process, just copy task title.

**In-person request?**
Do it right there. Opens on phone too—takes 30 seconds.

**Your own idea?**
Capture it immediately. Don't let it float in your head.

---

## Optional: Set Up Notifications

### **Email Digest (SendGrid)**

1. Sign up at sendgrid.com (free tier)
2. Get your API key
3. In Vercel environment variables, add:
   - `SENDGRID_API_KEY`: Your API key
   - `NOTIFICATION_EMAIL`: Your email address

You'll now get daily briefing emails at 8 AM with:
- Overdue tasks
- Tasks due today
- Tasks due this week

### **Slack Bot**

1. Create Slack app at api.slack.com
2. Enable Socket Mode
3. Get your bot token
4. In Vercel environment variables, add:
   - `SLACK_BOT_TOKEN`: Your bot token

You'll get Slack alerts for overdue tasks + daily briefing.

---

## Troubleshooting

### "Tasks not showing up"
- Check that Supabase tables exist (run SQL again)
- Verify environment variables in Vercel are correct
- Check browser console for errors (F12 → Console)

### "Calendar sync not working"
- Verify Google OAuth credentials are correct
- Check that Google Calendar API is enabled
- Log out and back in to refresh tokens

### "App won't load"
- Check Vercel build logs (Vercel dashboard → Deployments)
- Verify all environment variables are set
- Try clearing browser cache (Ctrl+Shift+Del)

### "Tasks keep disappearing"
- Check Supabase backups
- Verify your database hasn't hit storage limits (unlikely on free tier)

---

## Next Steps

**This Week:**
1. ✅ Deploy to Vercel (you're here)
2. ✅ Create first 5 tasks
3. ✅ Test Google Calendar sync
4. ✅ Set up email notifications (optional)

**Next Week:**
- Invite colleagues to shared tasks
- Set up Slack alerts
- Organize your PNGOPRA workflow
- Use Kanban for project planning

**Next Month:**
- Analyze your task completion data
- Optimize your prioritization
- Add time tracking estimates
- Review and adjust workflow

---

## Cost Breakdown

| Service | Cost | Notes |
|---------|------|-------|
| Vercel | Free | $20/month if you go Pro (not needed) |
| Supabase | Free | $25/month after 500MB (unlikely to hit) |
| Google Calendar API | Free | Unlimited API calls |
| SendGrid | Free | 100 emails/day free tier (enough for daily briefing) |
| Slack Bot | Free | Already included in your workspace |
| **TOTAL** | **$0** | Completely free to run |

---

## Your App is Now Live! 🎉

**What You've Built:**
- ✅ Task management system specifically for your role
- ✅ Integration with tools you already use (Google Calendar, Slack)
- ✅ Notifications that reach you where you are
- ✅ Mobile access (works on phone)
- ✅ Secure database (Supabase handles compliance)
- ✅ Zero cost to run

**What Comes Next:**
- Tasks no longer get lost
- You see overdue items immediately
- New requests are captured in seconds
- Your calendar stays in sync
- Daily reminders keep you focused

---

## Support

**Questions about deployment?**
- Check SETUP_GUIDE.md in the app folder
- Review the Vercel docs: https://vercel.com/docs
- Check Supabase docs: https://supabase.com/docs

**Need to modify the app?**
- All source code is in the zip file
- Components are in `app/components/`
- Styling uses Tailwind CSS (easy to customize)
- Database queries are in `app/lib/supabase.ts`

**Want to add features?**
- Email notifications → Already built! (SendGrid)
- Slack alerts → Already built!
- Calendar sync → Already built!
- Time tracking → Can add in 30 minutes
- Analytics dashboard → Can add in 1 hour

---

## Final Checklist

- [ ] Vercel account created
- [ ] Supabase account created
- [ ] Database tables created
- [ ] Google OAuth configured
- [ ] Environment variables set in Vercel
- [ ] App deployed and live
- [ ] First task created
- [ ] Dashboard views tested
- [ ] Calendar sync tested
- [ ] (Optional) Email notifications set up
- [ ] (Optional) Slack bot configured

---

**You're all set! Your Task Master EA is ready to revolutionize how you manage work across PNGOPRA, University, EmKay, and your personal projects.**

**Welcome to never forgetting a task again. 🚀**

