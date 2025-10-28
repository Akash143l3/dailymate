import DashboardLayout from "./components/DashboardLayout";

export default function HomePage() {
  return (
    <DashboardLayout>
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Welcome to DailyMate 👋</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Your personal AI companion to track habits, plan your day, and grow.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="p-4 border rounded-xl bg-white dark:bg-gray-900">
            <h2 className="font-semibold">Chat with AI</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Talk with your personal assistant and plan your day.
            </p>
          </div>
          <div className="p-4 border rounded-xl bg-white dark:bg-gray-900">
            <h2 className="font-semibold">Track Habits</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Keep track of your daily habits and build streaks.
            </p>
          </div>
          <div className="p-4 border rounded-xl bg-white dark:bg-gray-900">
            <h2 className="font-semibold">View Insights</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Get weekly summaries and insights from AI.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
