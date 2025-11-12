# 🧠 Smart Task Prioritizer

A web application that connects to your Todoist account and intelligently prioritizes your tasks using a custom scoring algorithm.

## ✨ Features

- **Todoist Integration**: Connect your Todoist account via OAuth
- **Smart Prioritization**: Automatically ranks tasks using a priority formula
- **Beautiful UI**: Modern, responsive design with Tailwind CSS
- **Real-time Scoring**: See priority scores, urgency, importance, and effort estimates

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- A Todoist account
- Todoist OAuth app credentials (see setup below)

### 1. Clone and Install

```bash
cd smart-task-prioritizer
npm install
```

### 2. Set Up Todoist OAuth

1. Go to [Todoist App Console](https://developer.todoist.com/appconsole.html)
2. Create a new app
3. Set the redirect URI to: `http://localhost:3000/api/auth/todoist/callback` (for local dev)
4. Copy your Client ID and Client Secret

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
TODOIST_CLIENT_ID=your_client_id_here
TODOIST_CLIENT_SECRET=your_client_secret_here
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Connect Your Todoist Account

Click "Connect with Todoist" and authorize the application. Your tasks will be fetched and ranked automatically!

## 📊 Priority Formula

Tasks are scored using the following formula:

```
Score = (Deadline Weight × Urgency) + (Importance Weight × Importance) - (Effort Weight × Effort)
```

**Default Weights:**
- Deadline Weight: 5
- Importance Weight: 3
- Effort Weight: 2

**Components:**
- **Urgency**: Based on deadline proximity (overdue = 1.0, due today = 0.9, etc.)
- **Importance**: Derived from Todoist priority (1-4 scale mapped to 0-1)
- **Effort**: Estimated from task content length (heuristic)

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **API**: Todoist REST API v2
- **Authentication**: OAuth 2.0

## 📁 Project Structure

```
smart-task-prioritizer/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   └── todoist/
│   │   │       ├── authorize/route.ts    # OAuth initiation
│   │   │       └── callback/route.ts    # OAuth callback handler
│   │   └── tasks/route.ts               # Fetch tasks from Todoist
│   ├── globals.css                       # Global styles
│   ├── layout.tsx                        # Root layout
│   └── page.tsx                          # Main page component
├── lib/
│   └── prioritize.ts                    # Priority scoring algorithm
└── package.json
```

## 🚢 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com/new)
3. Import your repository
4. Add environment variables:
   - `TODOIST_CLIENT_ID`
   - `TODOIST_CLIENT_SECRET`
   - `NEXT_PUBLIC_BASE_URL` (your Vercel URL)
5. Update your Todoist app's redirect URI to: `https://your-domain.vercel.app/api/auth/todoist/callback`
6. Deploy!

## 🔧 Customization

### Adjust Priority Weights

Edit `lib/prioritize.ts` to modify the default weights:

```typescript
const DEFAULT_WEIGHTS: PriorityWeights = {
  deadlineWeight: 5,    // Increase to prioritize deadlines more
  importanceWeight: 3,   // Increase to prioritize importance more
  effortWeight: 2,       // Increase to penalize high-effort tasks more
};
```

### Modify Effort Estimation

The `estimateEffort` function in `lib/prioritize.ts` currently uses task length as a heuristic. You can enhance this with:
- User-provided effort estimates
- Machine learning models
- Historical task completion data

## 🔮 Future Enhancements

- [ ] Add Notion or ClickUp integrations
- [ ] AI-powered task suggestions
- [ ] PWA support for mobile access
- [ ] Task history and analytics (Supabase)
- [ ] Customizable priority weights per user
- [ ] Task filtering and search
- [ ] Export prioritized lists

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Feel free to open issues or submit pull requests.

