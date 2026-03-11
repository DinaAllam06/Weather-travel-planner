"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Trip = {
  id: string;
  city: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  lat: number;
  lon: number;
};

function loadTrips(): Trip[] {
  try {
    return JSON.parse(localStorage.getItem("wtp_trips") || "[]");
  } catch {
    return [];
  }
}

function saveTrips(trips: Trip[]) {
  localStorage.setItem("wtp_trips", JSON.stringify(trips));
}

export default function NewTripPage() {
  const router = useRouter();
  const [city, setCity] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();

  // Get coordinates for the city
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
  );

  const geoData = await geoRes.json();

  if (!geoData.results || geoData.results.length === 0) {
    alert("City not found");
    return;
  }

  const location = geoData.results[0];

  const trip: Trip = {
    id: crypto.randomUUID(),
    city,
    startDate,
    endDate,
    createdAt: new Date().toISOString(),
    lat: location.latitude,
    lon: location.longitude,
  };

  const trips = loadTrips();
  saveTrips([trip, ...trips]);

  router.push("/trips");
}

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-10">
      <h1 className="text-3xl font-bold mb-6">Create a Trip 🌍</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-md">
        <input
          type="text"
          placeholder="Destination city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="p-3 rounded border"
          required
        />

        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="p-3 rounded border"
          required
        />

        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="p-3 rounded border"
          required
        />

        <button className="bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600">
          Save Trip
        </button>
      </form>
    </main>
  );
}