"use client";

import Globe from "react-globe.gl";
import { useEffect, useMemo, useState } from "react";

type SatPoint = {
  id: number;
  name: string;
  lat: number;
  lng: number;
  alt: number;
  color: string;
};

type OrbitPath = {
  id: number;
  name: string;
  color: string;
  points: { lat: number; lng: number; alt: number }[];
};

const SATELLITES = [
  { id: 25544, name: "ISS" },
  { id: 20580, name: "Hubble" },
  { id: 33591, name: "NOAA-19" },
];

const COLORS = ["#60a5fa", "#c084fc", "#f87171"];

export default function SatelliteTracker() {
  const [points, setPoints] = useState<SatPoint[]>([]);
  const [orbits, setOrbits] = useState<OrbitPath[]>([]);
  const [selectedSatId, setSelectedSatId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    async function loadSatellites() {
      try {
        setError("");

        const observerLat = 32.7555;
        const observerLng = -97.3308;
        const observerAlt = 0;
        const seconds = 90;

        const results = await Promise.all(
          SATELLITES.map(async (sat, index) => {
            const res = await fetch(
              `/api/satellites?id=${sat.id}&lat=${observerLat}&lng=${observerLng}&alt=${observerAlt}&seconds=${seconds}`
            );

            if (!res.ok) {
              throw new Error(`Failed to load ${sat.name}`);
            }

            const data = await res.json();
            const positions = data?.positions || [];

            if (!positions.length) return null;

            const current = positions[0];

            return {
              point: {
                id: sat.id,
                name: sat.name,
                lat: current.satlatitude,
                lng: current.satlongitude,
                alt: current.sataltitude,
                color: COLORS[index % COLORS.length],
              },
              orbit: {
                id: sat.id,
                name: sat.name,
                color: COLORS[index % COLORS.length],
                points: positions.map((p: any) => ({
                  lat: p.satlatitude,
                  lng: p.satlongitude,
                  alt: (p.sataltitude || 0) / 6371,
                })),
              },
            };
          })
        );

        const valid = results.filter(Boolean) as {
          point: SatPoint;
          orbit: OrbitPath;
        }[];

        setPoints(valid.map((item) => item.point));
        setOrbits(valid.map((item) => item.orbit));
        setLastUpdated(new Date().toLocaleTimeString());

        if (!selectedSatId && valid.length > 0) {
          setSelectedSatId(valid[0].point.id);
        }
      } catch {
        setError("Could not load satellite positions.");
      }
    }

    loadSatellites();
    const interval = setInterval(loadSatellites, 5000);

    return () => clearInterval(interval);
  }, [selectedSatId]);

  const selectedSat =
    points.find((sat) => sat.id === selectedSatId) || points[0] || null;

  const globePoints = useMemo(() => {
    return points.map((sat) => ({
      ...sat,
      size: sat.id === selectedSatId ? 0.9 : 0.45,
      altitude: sat.id === selectedSatId ? 0.035 : 0.02,
    }));
  }, [points, selectedSatId]);

  const selectedOrbit = useMemo(() => {
    return orbits.find((orbit) => orbit.id === selectedSatId) || null;
  }, [orbits, selectedSatId]);

  return (
    <section className="mt-10 rounded-3xl border border-white/10 bg-black/30 p-6 backdrop-blur-sm">
      <div className="mb-6">
        <p className="text-sm uppercase tracking-[0.3em] text-blue-300">
          Mission Control
        </p>
        <h2 className="mt-2 text-3xl font-semibold">
          Live Satellite Tracker
        </h2>
        <p className="mt-2 text-gray-300">
          Track satellites in orbit around Earth and follow one in real time.
        </p>
        <p className="mt-2 text-sm text-gray-400">
          Last updated: {lastUpdated || "Loading..."}
        </p>
      </div>

      {error ? (
        <p className="text-red-300">{error}</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.6fr_0.9fr]">
          <div className="flex justify-center">
            <div className="h-[500px] w-full max-w-[760px] overflow-hidden rounded-2xl border border-white/10 bg-black/20">
              <Globe
                width={900}
                height={500}
                globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
                bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                backgroundColor="rgba(0,0,0,0)"
                showAtmosphere={true}
                atmosphereColor="lightskyblue"
                atmosphereAltitude={0.24}
                pointsData={globePoints}
                pointLat="lat"
                pointLng="lng"
                pointAltitude="altitude"
                pointColor="color"
                pointRadius="size"
                labelsData={globePoints}
                labelLat="lat"
                labelLng="lng"
                labelText="name"
                labelSize={1.1}
                labelDotRadius={0.25}
                labelColor={() => "white"}
                pathsData={selectedOrbit ? [selectedOrbit] : []}
                pathPoints="points"
                pathPointLat="lat"
                pathPointLng="lng"
                pathPointAlt="alt"
                pathColor={(d: any) => d.color}
                pathStroke={0.8}
                pathDashLength={0.35}
                pathDashGap={0.2}
                pathDashAnimateTime={2000}
                onPointClick={(point: any) => setSelectedSatId(point.id)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-blue-300">
                Tracking Now
              </p>
              {selectedSat ? (
                <>
                  <h3 className="mt-3 text-2xl font-semibold">
                    {selectedSat.name}
                  </h3>
                  <div className="mt-4 space-y-2 text-sm text-gray-300">
                    <p>NORAD ID: {selectedSat.id}</p>
                    <p>Latitude: {selectedSat.lat.toFixed(2)}°</p>
                    <p>Longitude: {selectedSat.lng.toFixed(2)}°</p>
                    <p>Altitude: {selectedSat.alt.toFixed(2)} km</p>
                  </div>
                </>
              ) : (
                <p className="mt-3 text-gray-300">Loading satellite data...</p>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-blue-300">
                Available Satellites
              </p>
              <div className="mt-4 space-y-3">
                {points.map((sat) => {
                  const active = sat.id === selectedSatId;

                  return (
                    <button
                      key={sat.id}
                      onClick={() => setSelectedSatId(sat.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-blue-400/40 bg-blue-500/10"
                          : "border-white/10 bg-black/20 hover:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{sat.name}</span>
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: sat.color }}
                        />
                      </div>
                      <p className="mt-2 text-sm text-gray-300">
                        Lat {sat.lat.toFixed(2)} • Lng {sat.lng.toFixed(2)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}