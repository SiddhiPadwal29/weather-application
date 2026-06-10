import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import { DailyForecast } from "../types";
import { TrendingUp } from "lucide-react";

interface WeatherTrendsProps {
  forecast: DailyForecast[];
  isCelsius: boolean;
}

export const WeatherTrends: React.FC<WeatherTrendsProps> = ({
  forecast,
  isCelsius
}) => {
  const getTemp = (c: number) => {
    if (isCelsius) return Math.round(c);
    return Math.round((c * 9) / 5 + 32);
  };

  const chartData = forecast.map((day) => {
    try {
      const date = new Date(day.date + "T00:00:00");
      const name = date.toLocaleDateString(undefined, { weekday: "short" });
      return {
        day: name,
        date: day.date,
        "Max Temp": getTemp(day.tempMax),
        "Min Temp": getTemp(day.tempMin)
      };
    } catch {
      return {
        day: day.date,
        date: day.date,
        "Max Temp": getTemp(day.tempMax),
        "Min Temp": getTemp(day.tempMin)
      };
    }
  });

  const unit = isCelsius ? "°C" : "°F";

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-zinc-950 border border-zinc-800 p-4 shadow-xl">
          <p className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest mb-2">// OUTLOOK_DAY: {label}</p>
          <div className="space-y-1.5 text-xs font-mono">
            {payload.map((pld: any) => (
              <p key={pld.name} style={{ color: pld.color }} className="text-[11px] font-bold">
                {pld.name.toUpperCase()}: <span className="text-zinc-100 font-black text-sm">{pld.value}{unit}</span>
              </p>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-zinc-900/40 border border-zinc-800 p-6 shadow-xl animate-in fade-in zoom-in-95 duration-300">
      <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 mb-6 flex items-center justify-between">
        <span>[ CHART_OUTLOOK_DISTRIBUTION_NODE ]</span>
        <span className="text-indigo-400">[ UNIT: {unit} ]</span>
      </div>
      <div className="w-full h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={1} />
            <XAxis
              dataKey="day"
              stroke="#52525b"
              fontSize={10}
              fontWeight={700}
              tickLine={false}
              axisLine={false}
              className="font-mono uppercase"
            />
            <YAxis
              stroke="#52525b"
              fontSize={10}
              fontWeight={700}
              tickLine={false}
              axisLine={false}
              domain={["auto", "auto"]}
              className="font-mono"
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="rect"
              iconSize={8}
              wrapperStyle={{ fontSize: "10px", fontFamily: "monospace", paddingTop: "12px", textTransform: "uppercase" }}
            />
            <Line
              type="monotone"
              dataKey="Max Temp"
              stroke="#ef4444"
              strokeWidth={3}
              activeDot={{ r: 6 }}
              dot={{ r: 3, strokeDasharray: "" }}
            />
            <Line
              type="monotone"
              dataKey="Min Temp"
              stroke="#4338ca"
              strokeWidth={3}
              activeDot={{ r: 6 }}
              dot={{ r: 3, strokeDasharray: "" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
