"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Trip = {
  id: string;
  city: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  lat: number;
  lon: number;
};

function labelTemp(c: number) {
  if (c >= 28) return "Hot";
  if (c >= 18) return "Warm";
  if (c >= 10) return "Mild";
  return "Cold";
}

function WeatherPreview({ lat, lon }: { lat: number; lon: number }) {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [data, setData] = useState<null | {
    date: string;
    tMax: number;
    tMin: number;
    rainChance: number;
  }>(null);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        setLoading(true);
        setErr(null);

        const url =
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${lat}&longitude=${lon}` +
          `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
          `&timezone=auto`;

        const res = await fetch(url);
        if (!res.ok) throw new Error(`Weather request failed (${res.status})`);

        const json = await res.json();

        const date = json?.daily?.time?.[0];
        const tMax = json?.daily?.temperature_2m_max?.[0];
        const tMin = json?.daily?.temperature_2m_min?.[0];
        const rainChance = json?.daily?.precipitation_probability_max?.[0];

        if (!date || tMax == null || tMin == null || rainChance == null) {
          throw new Error("Weather data missing");
        }

        if (!cancelled) {
          setData({ date, tMax, tMin, rainChance });
        }
      } catch (e: any) {
        if (!cancelled) setErr(e?.message ?? "Weather error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();

    return () => {
      cancelled = true;
    };
  }, [lat, lon]);

  if (loading) return <p className="text-sm text-gray-500">Loading weather…</p>;
  if (err) return <p className="text-sm text-red-500">Weather: {err}</p>;
  if (!data) return null;

  return (
    <p className="text-sm text-blue-400">
      {data.date}: {Math.round(data.tMax)}° / {Math.round(data.tMin)}°C • Rain{" "}
      {Math.round(data.rainChance)}% • {labelTemp(data.tMax)}
    </p>
  );
}

export default function TripsDashboard() {
  const [trips, setTrips] = useState<Trip[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("wtp_trips") || "[]");
      setTrips(saved);
    } catch {
      setTrips([]);
    }
  }, []);

  function deleteTrip(id: string) {
    const next = trips.filter((t) => t.id !== id);
    setTrips(next);
    localStorage.setItem("wtp_trips", JSON.stringify(next));
  }

  return (
    <main className="min-h-screen p-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Your Trips ✈️</h1>
        <Link
          href="/trips/new"
          className="bg-blue-500 text-white px-5 py-2 rounded-lg hover:bg-blue-600"
        >
          + New Trip
        </Link>
      </div>

      {trips.length === 0 ? (
        <p className="text-gray-500">No trips yet. Create your first one!</p>
      ) : (
        <ul className="space-y-4">
          {trips.map((trip) => (
            <li
              key={trip.id}
              className="border rounded-lg p-4 flex items-center justify-between"
            >
              <div>
                <h2 className="font-semibold">{trip.city}</h2>

                <p className="text-sm text-gray-500">
                  {trip.startDate} → {trip.endDate}
                </p>

                <p className="text-sm text-blue-400">
                  Coordinates: {trip.lat}, {trip.lon}
                </p>

                <WeatherPreview lat={trip.lat} lon={trip.lon} />
              </div>

              <button
                onClick={() => deleteTrip(trip.id)}
                className="text-red-500 hover:underline"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}