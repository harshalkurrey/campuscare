import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '../layouts/RootLayout';
import { LandingPage } from '../features/landing/LandingPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <LandingPage />,
      },
      {
        path: '*',
        element: (
          <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 mb-4">
              404
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Page Not Found</h2>
            <p className="text-zinc-500 text-sm mb-6 max-w-sm">
              The requested route is either not yet scheduled in this phase or does not exist.
            </p>
            <a
              href="/"
              className="inline-flex items-center justify-center text-sm font-medium px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
            >
              Back to Overview
            </a>
          </div>
        ),
      },
    ],
  },
]);
