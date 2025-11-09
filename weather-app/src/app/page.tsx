import { WeatherDashboard } from "@/components/WeatherDashboard";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.25)_0,_rgba(255,255,255,0)_55%)]" />
      <div className="relative z-10 px-4 py-20 sm:px-6 md:px-10">
        <WeatherDashboard />
      </div>
    </div>
  );
}
