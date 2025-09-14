# Study Plans Assignment

A comprehensive study plans application built with Next.js, React, TypeScript, Tailwind CSS, and shadcn/ui. This application allows users to browse study plans, subscribe to them, track progress, and includes an admin panel for managing plans.

## Features

### Core Features
- **Browse Plans**: View study plans with search and filtering capabilities
- **Plan Details**: Detailed view with modules, lessons, and FAQ sections
- **Subscription Management**: Subscribe to plans and track learning progress
- **Progress Tracking**: Mark modules as completed with optimistic updates
- **Admin Panel**: Full CRUD operations for managing study plans (protected by admin token)

### Technical Features
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Accessibility**: ARIA labels, keyboard navigation, and screen reader support
- **Form Validation**: React Hook Form with Yup validation
- **State Management**: Optimistic updates with error rollback
- **API Design**: RESTful API with in-memory data store
- **Type Safety**: Full TypeScript implementation

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Form Handling**: React Hook Form
- **Validation**: Yup
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm, yarn, or pnpm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd jeel-pay-assignment
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Set up environment variables:
```bash
cp env.example .env.local
```

Edit `.env.local` and set your admin token:
```env
ADMIN_TOKEN=your-secure-admin-token-here
```

4. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### For Users

1. **Browse Plans**: Visit `/plans` to see all available study plans
2. **Search & Filter**: Use the search bar and tag filters to find specific plans
3. **View Details**: Click on any plan to see detailed information
4. **Subscribe**: Click "Subscribe Now" to enroll in a plan
5. **Track Progress**: Visit `/me` to see your subscription and mark modules as completed

### For Administrators

1. **Access Admin Panel**: Visit `/admin`
2. **Login**: Enter the admin token you configured in the environment variables
3. **Manage Plans**: Create, edit, or delete study plans
4. **Plan Structure**: Each plan includes:
   - Basic information (title, description, duration, price)
   - Tags for categorization
   - Modules with lessons

## API Endpoints

### Public Endpoints
- `GET /api/plans` - List all plans (supports ?q= and ?tag= query parameters)
- `GET /api/plans/[slug]` - Get specific plan details
- `POST /api/subscribe` - Subscribe to a plan
- `GET /api/me` - Get user's subscription
- `PATCH /api/progress` - Update progress

### Admin Endpoints (require x-admin-token header)
- `POST /api/plans` - Create new plan
- `PUT /api/plans/[slug]` - Update existing plan
- `DELETE /api/plans/[slug]` - Delete plan

## Data Structure

### Plan Schema
```typescript
{
  title: string;
  slug: string;
  description: string;
  durationWeeks: number;
  price?: number;
  tags: string[];
  modules: {
    id: string;
    title: string;
    lessons: string[];
  }[];
}
```

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── _store.ts      # In-memory data store
│   │   ├── plans/         # Plans API endpoints
│   │   ├── subscribe/     # Subscription endpoint
│   │   ├── me/           # User subscription endpoint
│   │   └── progress/     # Progress tracking endpoint
│   ├── plans/            # Plans pages
│   ├── me/               # User subscription page
│   ├── admin/            # Admin panel
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── components/
│   ├── ui/               # shadcn/ui components
│   └── navigation.tsx    # Navigation component
└── lib/
    ├── utils.ts          # Utility functions
    └── validations.ts    # Yup validation schemas
```

## Environment Variables

Create a `.env.local` file with:

```env
ADMIN_TOKEN=your-secure-admin-token-here
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set the `ADMIN_TOKEN` environment variable in Vercel dashboard
4. Deploy

### Other Platforms

1. Build the application:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

3. Ensure environment variables are set on your hosting platform

## Development

### Adding New Features

1. **API Routes**: Add new routes in `src/app/api/`
2. **Pages**: Create new pages in `src/app/`
3. **Components**: Add reusable components in `src/components/`
4. **Validation**: Update schemas in `src/lib/validations.ts`

### Code Quality

- TypeScript for type safety
- ESLint for code linting
- Responsive design with Tailwind CSS
- Accessibility best practices

## License

This project is for assignment purposes.
