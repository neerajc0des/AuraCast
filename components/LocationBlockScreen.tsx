"use client";
import { useGlobalContext } from "@/app/context/globalContext";
import { MapPin } from "lucide-react";

export default function LocationBlockedScreen() {
  const { fetchUsrLoc } = useGlobalContext();

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background gap-6 text-center px-6">
      <MapPin size={48} className="text-muted-foreground" />
      <h1 className="text-2xl font-semibold">Location Access Required</h1>
      <p className="text-muted-foreground max-w-sm">
        This app needs your location to show weather data. Please allow location
        access in your browser settings, then click retry.
      </p>
      <div className="flex flex-col gap-2 items-center">
        <button
          onClick={fetchUsrLoc}
          className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition"
        >
          Retry
        </button>
        <p className="text-xs text-muted-foreground">
          In Chrome: click the 🔒 icon in the address bar → Allow Location
        </p>
      </div>
    </div>
  );
}