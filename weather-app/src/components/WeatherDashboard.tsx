"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type WeatherSummary = {
  location: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  current: {
    temperature: number;
    windSpeed: number;
    weatherCode: number;
    weatherText: string;
    icon: string;
    time: string;
  };
  daily: Array<{
    date: string;
    weatherCode: number;
    weatherText: string;
    icon: string;
    temperatureMax: number;
    temperatureMin: number;
    precipitationSum: number;
  }>;
};

const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat("pl-PL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(isoDate));

const formatHour = (isoDate: string) =>
  new Intl.DateTimeFormat("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoDate));

const DEFAULT_LOCATION = "Przedwojów";

export function WeatherDashboard() {
  const [query, setQuery] = useState(DEFAULT_LOCATION);
  const [weather, setWeather] = useState<WeatherSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const currentDateLabel = useMemo(() => {
    if (!weather?.current.time) {
      return "";
    }
    return formatDate(weather.current.time);
  }, [weather]);

  const loadWeather = useCallback(async (search: string) => {
    setError(null);
    setLoading(true);
    try {
      const response = await fetch(`/api/weather?query=${encodeURIComponent(search)}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Nie udało się pobrać danych.");
      }
      setWeather(data as WeatherSummary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wystąpił nieznany błąd.");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(DEFAULT_LOCATION);
  }, [loadWeather]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!query.trim()) {
      setError("Podaj nazwę miejscowości.");
      return;
    }
    loadWeather(query);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 rounded-3xl border border-white/10 bg-white/10 p-10 shadow-xl backdrop-blur">
      <header className="space-y-4 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Prognoza pogody
        </h1>
        <p className="text-white/70">
          Sprawdź aktualne warunki i prognozę dla dowolnego miejsca w Polsce.
        </p>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 sm:flex-row sm:items-center"
        >
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Wpisz miejscowość"
            className="flex-1 rounded-full border border-white/20 bg-white/20 px-6 py-3 text-base font-medium text-white placeholder:text-white/60 focus:border-white focus:outline-none focus:ring-2 focus:ring-white/60"
          />
          <button
            type="submit"
            className="rounded-full bg-white px-8 py-3 text-base font-semibold text-slate-900 transition hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-white/50"
            disabled={loading}
          >
            {loading ? "Ładowanie..." : "Pokaż pogodę"}
          </button>
        </form>
        {error ? (
          <p className="text-sm font-medium text-red-200">{error}</p>
        ) : null}
      </header>

      {weather ? (
        <section className="space-y-6 rounded-2xl border border-white/10 bg-slate-900/40 p-8 text-white shadow-inner">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-white/60">
                Aktualna pogoda
              </p>
              <h2 className="text-3xl font-semibold">
                {weather.location.name}, {weather.location.country}
              </h2>
              <p className="text-sm text-white/60">
                {currentDateLabel} · ostatnia aktualizacja{" "}
                {formatHour(weather.current.time)}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-5xl">{weather.current.icon}</span>
              <div className="text-4xl font-bold">
                {Math.round(weather.current.temperature)}°C
              </div>
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl bg-white/10 p-4 text-center">
              <p className="text-sm uppercase text-white/60">Opis</p>
              <p className="text-lg font-semibold">{weather.current.weatherText}</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 text-center">
              <p className="text-sm uppercase text-white/60">Wiatr</p>
              <p className="text-lg font-semibold">
                {Math.round(weather.current.windSpeed)} km/h
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 text-center">
              <p className="text-sm uppercase text-white/60">Współrzędne</p>
              <p className="text-sm font-medium">
                {weather.location.latitude.toFixed(2)}°N ·{" "}
                {weather.location.longitude.toFixed(2)}°E
              </p>
            </div>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-white/60">
              Prognoza 7-dniowa
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {weather.daily.map((day) => (
                <article
                  key={day.date}
                  className="flex flex-col gap-3 rounded-2xl bg-white/10 p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between text-sm text-white/80">
                    <span className="font-semibold">{formatDate(day.date)}</span>
                    <span>{day.icon}</span>
                  </div>
                  <p className="text-base font-medium text-white">
                    {day.weatherText}
                  </p>
                  <div className="flex items-end justify-between text-sm">
                    <div>
                      <p className="text-white/60">Temperatura</p>
                      <p className="font-semibold text-white">
                        {Math.round(day.temperatureMax)}° /{" "}
                        {Math.round(day.temperatureMin)}°C
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-white/60">Opady</p>
                      <p className="font-semibold text-white">
                        {day.precipitationSum.toFixed(1)} mm
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
