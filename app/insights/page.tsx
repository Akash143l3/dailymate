import DashboardLayout from "../components/DashboardLayout";

export default function InsightsPage() {
  return (
    <DashboardLayout>
      <h1 className="text-2xl font-semibold mb-4">Your Insights 📊</h1>
      <div className="p-4 border rounded-xl bg-white dark:bg-gray-900">
        <p>AI-generated insights will appear here.</p>
      </div>
    </DashboardLayout>
  );
}
