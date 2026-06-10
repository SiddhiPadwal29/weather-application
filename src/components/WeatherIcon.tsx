import React from "react";
import {
  Sun,
  Cloud,
  CloudRain,
  CloudDrizzle,
  CloudSnow,
  CloudLightning,
  CloudFog,
  HelpCircle
} from "lucide-react";

interface WeatherIconProps {
  condition: string;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  condition,
  className = "w-6 h-6",
  size = 24
}) => {
  const norm = condition.toLowerCase();

  if (norm.includes("clear") || norm === "sun") {
    return <Sun size={size} className={`${className} text-amber-400`} />;
  }
  if (norm.includes("thunderstorm") || norm.includes("lightning")) {
    return <CloudLightning size={size} className={`${className} text-purple-400 animate-pulse`} />;
  }
  if (norm.includes("rain") || norm.includes("shower")) {
    return <CloudRain size={size} className={`${className} text-blue-400`} />;
  }
  if (norm.includes("drizzle")) {
    return <CloudDrizzle size={size} className={`${className} text-teal-350`} />;
  }
  if (norm.includes("snow") || norm.includes("ice") || norm.includes("hail") || norm.includes("freeze")) {
    return <CloudSnow size={size} className={`${className} text-sky-200`} />;
  }
  if (norm.includes("fog") || norm.includes("mist") || norm.includes("haze") || norm.includes("smoke") || norm.includes("atmosphere")) {
    return <CloudFog size={size} className={`${className} text-slate-400`} />;
  }
  if (norm.includes("cloud") || norm.includes("overcast")) {
    return <Cloud size={size} className={`${className} text-slate-300`} />;
  }

  return <Sun size={size} className={`${className} text-amber-400`} />;
};
