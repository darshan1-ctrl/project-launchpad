
## Phase 7 Implementation Plan

### Step 1: PWA Setup (Installability + Service Worker)
- Install `vite-plugin-pwa`
- Create web app manifest with icons, theme colors, shortcuts
- Configure service worker with offline caching (disabled in dev, guarded against iframes/preview)
- Add install prompt UI
- Add offline indicator component
- Add `/~oauth` to `navigateFallbackDenylist`

### Step 2: In-App Notification Center
- Build notification center dropdown (bell icon → full list with filters)
- Mark read/unread, mark all read, delete notifications
- Notification categories: study reminders, task deadlines, achievements, system

### Step 3: Browser Push Notifications
- Create edge function for push notification scheduling
- Implement Web Push API with permission management
- Notification scheduling for: study reminders, break alerts, task deadlines, daily goals, weekly reviews
- Smart timing based on user activity patterns

### Step 4: YouTube API Integration
- Request `YOUTUBE_API_KEY` secret from user
- Create edge function for YouTube Data API search
- Build video search UI filtered by subject/topic
- Video bookmarking and integration with study sessions

### Step 5: Google Calendar Sync
- Set up Google Calendar OAuth (requires user's own credentials or connector)
- Create edge function for calendar sync
- Import/export study sessions and task deadlines to calendar

### Step 6: File Storage & Data Export
- Create Supabase storage bucket for user uploads
- Add file upload to study sessions (notes, attachments)
- Enhanced data export: JSON, CSV, PDF reports

### Step 7: Accessibility & Polish
- ARIA labels, keyboard navigation, focus management
- Screen reader support for key flows
- Skip navigation links
- High contrast mode support

**Note**: YouTube API and Calendar sync require API keys/OAuth credentials from the user. I'll set up the infrastructure and prompt for keys.
