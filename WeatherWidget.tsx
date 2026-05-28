/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { CloudRain, Wind, Droplets, AlertTriangle, ShieldCheck } from 'lucide-react';
import { WeatherData, Language } from '../types';
import { translations } from '../translations';

interface WeatherWidgetProps {
  division: string;
  lang: Language;
}

export default function WeatherWidget({ division, lang }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const t = translations[lang];

  useEffect(() => {
    setLoading(true);
    fetch(`/api/weather?division=${encodeURIComponent(division)}`)
      .then((res) => res.json())
      .then((data) => {
        setWeather(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load weather data:', err);
        setLoading(false);
      });
  }, [division]);

  if (loading) {
    return (
      <div className="animate-pulse bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 h-48 flex flex-col justify-between shadow-xs">
        <div className="h-6 w-32 bg-zinc-200 dark:bg-zinc-800 rounded-md"></div>
        <div className="flex gap-4">
          <div className="h-12 w-12 bg-zinc-200 dark:bg-zinc-800 rounded-full"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-md"></div>
            <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded-md"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!weather) return null;

  const showsAlert = !!weather.alertMessage;

  return (
    <div id="weather-widget-container" className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-xs relative overflow-hidden transition-all hover:border-emerald-500/30">
      {/* Decorative gradient overlay matching Bangladeshi vibes (Soft emerald) */}
      <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-500/5 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none"></div>

      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-mono">
            {t.weatherAlert}
          </span>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 font-sans mt-0.5">
            {weather.location} ({lang === 'bn' ? 'আবহাওয়া' : 'Weather'})
          </h3>
        </div>
        <div className="text-right">
          <div className="text-3xl font-extrabold text-zinc-950 dark:text-white flex items-start justify-end">
            {weather.temperature}
            <span className="text-base font-medium mt-1">°C</span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            {lang === 'bn' ? weather.condition : weather.condition}
          </p>
        </div>
      </div>

      {/* Grid Specs */}
      <div className="grid grid-cols-3 gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300">
        <div className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800/40 p-2 rounded-xl">
          <Droplets className="w-4 h-4 text-sky-500" />
          <div>
            <p className="text-[10px] text-zinc-400 font-medium uppercase">{t.humidity}</p>
            <p className="text-xs font-semibold text-zinc-850 dark:text-zinc-100">{weather.humidity}%</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800/40 p-2 rounded-xl">
          <Wind className="w-4 h-4 text-teal-500" />
          <div>
            <p className="text-[10px] text-zinc-400 font-medium uppercase">{t.windSpeed}</p>
            <p className="text-xs font-semibold text-zinc-850 dark:text-zinc-100">{weather.windSpeed} km/h</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800/40 p-2 rounded-xl">
          <CloudRain className="w-4 h-4 text-emerald-500" />
          <div>
            <p className="text-[10px] text-zinc-400 font-medium uppercase">{lang === 'bn' ? 'বায়ু সূচক' : 'Air Quality'}</p>
            <p className="text-xs font-semibold text-zinc-850 dark:text-zinc-100 truncate">{weather.airQuality.split(' ')[0]}</p>
          </div>
        </div>
      </div>

      {/* Critical Meteorological Warnings */}
      {showsAlert ? (
        <div className="mt-4 flex items-start gap-3 bg-red-50 dark:bg-red-500/10 border border-red-200/50 dark:border-red-500/20 p-3 rounded-xl">
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-red-600 dark:text-red-400 font-sans">
              {t.alertTitle}!
            </p>
            <p className="text-xs font-medium text-red-800 dark:text-red-300/90 mt-0.5">
              {weather.alertMessage}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2 bg-emerald-50 dark:bg-emerald-500/10 p-2 px-3 rounded-xl border border-emerald-200/40 dark:border-emerald-500/20">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            {lang === 'bn' ? 'কোনো তাৎক্ষণিক বিপদ বা ঝড় সতর্কতা নেই' : 'No emergency threats active currently.'}
          </span>
        </div>
      )}
    </div>
  );
}
