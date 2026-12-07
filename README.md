# Circle

Circle is a social media application built with Next.js. It combines social posting and user connections with real-time messaging powered by Firebase Realtime Database.

## Tech stack

- **Application framework:** Next.js 16
- **UI:** React 18 and Tailwind CSS
- **Backend:** Next.js API routes/handlers
- **Primary application database:** MongoDB with Mongoose
- **Authentication:** NextAuth.js
- **Real-time messaging:** Firebase Realtime Database
- **Media integration:** Cloudinary
- **Notifications:** Sonner

## Features

- User authentication and session handling with NextAuth.js
- Posts-based home page
- Follow functionality
- Real-time chat using Firebase Realtime Database
- Server-side application endpoints implemented within Next.js
- MongoDB data access through Mongoose
- Cloudinary integration for media handling
- Shared application layout and toast notifications

## Architecture

Circle uses a full-stack Next.js architecture; it does not require a separate Express backend.

- **Frontend:** React components within the Next.js App Router.
- **Backend:** Next.js API routes/handlers provide server-side application functionality.
- **Application data:** MongoDB, accessed through Mongoose.
- **Real-time chat:** Firebase Realtime Database synchronizes chat data in real time.
- **Authentication:** NextAuth.js manages application sessions.
- **Media:** Cloudinary is included for media management.

## Getting started

### Prerequisites

- Node.js with support for the `--env-file` option where applicable
- npm
- A MongoDB database
- A Firebase project with Realtime Database configured
- A Cloudinary account for media functionality

### Installation

```bash
git clone https://github.com/M-Usman-Shafique/Circle.git
cd Circle
npm install
```

### Environment configuration

Create a `.env.local` file in the project root. Start from the repository's `.env.example` and provide the required values.

The example environment file includes configuration for:

| Variable group | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection |
| `NEXTAUTH_URL`, `NEXTAUTH_SECRET` | NextAuth configuration |
| Cloudinary variables | Cloudinary account and API configuration |
| Firebase public configuration | Firebase client initialization, including Realtime Database |

Use the exact Firebase variable names from `.env.example`. Keep private credentials and server secrets out of source control. Firebase client configuration and database security rules should be configured appropriately for your Firebase project.

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build and run for production

```bash
npm run build
npm run start
```

## Project structure

The inspected project uses the Next.js App Router. Key files include:

- `app/page.js` — home page and posts entry point
- `app/layout.js` — root layout and metadata
- `app/clientLayout.js` — client-side providers and shared layout
- `context/FollowContext.js` — follow state and follow API interactions

## Notes

- Configure Firebase Realtime Database rules before deploying chat functionality.
- Configure MongoDB, NextAuth, and Cloudinary values for the target environment.
- Do not commit real environment-variable values.

## License

No repository license has been confirmed.
