import DashboardLayout from "../components/DashboardLayout";

export default function HabitsPage() {
  return (
    <DashboardLayout>
      <h1 className="text-2xl font-semibold mb-4">Your Habits 🏆</h1>
      <div className="p-4 border rounded-xl bg-white dark:bg-gray-900">
        <p>Habit tracking will be added here.</p>
      </div>
    </DashboardLayout>
  );
}
