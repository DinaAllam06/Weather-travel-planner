export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-10">
      <h1 className="text-4xl font-bold mb-6">🌤️ Weather Travel Planner</h1>

      <p className="text-lg text-gray-400 mb-10">
        Plan trips with weather forecasts, packing suggestions, and daily itineraries.
      </p>

      <a
        href="/trips/new"
        className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600"
      >
        Create a Trip
      </a>
    </main>
  );
}