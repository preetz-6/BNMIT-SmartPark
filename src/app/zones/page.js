"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Car, CheckCircle, AlertCircle, Building2 } from "lucide-react";

export default function ZonesPage() {
  const router = useRouter();
  const [zones, setZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = window.localStorage.getItem("bnmitUser");
    if (!savedUser) router.push("/login");

    fetch("/api/sql/stats?type=zones")
      .then(r => r.json())
      .then(d => {
        if (d.data) setZones(d.data);
        setLoading(false);
      })
      .catch(() => {
        // Fallback static data if MySQL not running
        setZones([
          { zone_code: "BLK_A", zone_name: "Block A Parking", total_capacity: 120, current_occupied: 87, available_slots: 33, occupancy_percent: 72.5, total_reports: 5 },
          { zone_code: "BLK_B", zone_name: "Block B Parking", total_capacity: 80, current_occupied: 62, available_slots: 18, occupancy_percent: 77.5, total_reports: 3 },
          { zone_code: "BLK_C", zone_name: "Block C Parking", total_capacity: 60, current_occupied: 41, available_slots: 19, occupancy_percent: 68.3, total_reports: 2 },
          { zone_code: "FAC_LOT", zone_name: "Faculty Parking", total_capacity: 40, current_occupied: 28, available_slots: 12, occupancy_percent: 70, total_reports: 1 },
          { zone_code: "VIS_LOT", zone_name: "Visitor Parking", total_capacity: 25, current_occupied: 8, available_slots: 17, occupancy_percent: 32, total_reports: 0 },
          { zone_code: "MAIN_GT", zone_name: "Main Gate", total_capacity: 10, current_occupied: 3, available_slots: 7, occupancy_percent: 30, total_reports: 0 },
        ]);
        setLoading(false);
      });
  }, [router]);

  const getZoneColor = (pct) => {
    if (pct > 85) return { bg: "fill-sienna-500", text: "text-sienna-600", solid: "bg-sienna-500" };
    if (pct > 65) return { bg: "fill-brass-500", text: "text-brass-600", solid: "bg-brass-500" };
    return { bg: "fill-sage-500", text: "text-sage-600", solid: "bg-sage-500" };
  };

  // Map positions on SVG (matches campus-like layout)
  const zonePositions = {
    BLK_A: { x: 80, y: 100, w: 120, h: 80 },
    BLK_B: { x: 220, y: 100, w: 100, h: 80 },
    BLK_C: { x: 340, y: 100, w: 80, h: 80 },
    FAC_LOT: { x: 80, y: 220, w: 100, h: 60 },
    VIS_LOT: { x: 200, y: 220, w: 80, h: 60 },
    MAIN_GT: { x: 300, y: 220, w: 120, h: 60 },
  };

  return (
    <div className="min-h-screen bg-grain pb-12">
      <header className="sticky top-0 z-30 glass-light border-b border-ink-900/5">
        <div className="px-6 py-4 flex items-center gap-4 max-w-4xl mx-auto">
          <button onClick={() => router.push("/dashboard")} className="p-2 hover:bg-ink-900/5 rounded-full">
            <ArrowLeft className="w-5 h-5 text-ink-900" />
          </button>
          <div>
            <h1 className="font-display text-xl text-ink-900">Campus Zone Map</h1>
            <p className="text-xs text-ink-700/70">Interactive · live occupancy</p>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-4xl mx-auto">
        <div className="mb-8 fade-up">
          <div className="eyebrow text-sienna-500 mb-2">Interactive · Visualization</div>
          <h2 className="headline-lg text-ink-900">BNMIT campus, <span className="italic text-gradient-warm">at a glance.</span></h2>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mb-6 text-xs fade-up" style={{animationDelay: "0.1s"}}>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-sage-500" />
            <span className="text-ink-700">Open (under 65%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-brass-500" />
            <span className="text-ink-700">Busy (65-85%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-sienna-500" />
            <span className="text-ink-700">Full (over 85%)</span>
          </div>
        </div>

        {/* SVG Map */}
        <div className="card-edit p-6 mb-6 fade-up" style={{animationDelay: "0.15s"}}>
          <svg viewBox="0 0 500 320" className="w-full h-auto">
            {/* Background */}
            <rect width="500" height="320" fill="#F5F1EA" rx="8" />

            {/* Roads */}
            <rect x="0" y="180" width="500" height="20" fill="#0A1628" opacity="0.08" />
            <rect x="200" y="0" width="20" height="320" fill="#0A1628" opacity="0.08" />

            {/* Title */}
            <text x="250" y="30" textAnchor="middle" className="font-display" fontSize="14" fill="#0A1628" fontStyle="italic">
              BNMIT Campus
            </text>

            {/* Zones */}
            {zones.map((z) => {
              const pos = zonePositions[z.zone_code];
              if (!pos) return null;
              const color = getZoneColor(z.occupancy_percent || 0);
              const isSelected = selectedZone?.zone_code === z.zone_code;
              return (
                <g
                  key={z.zone_code}
                  onClick={() => setSelectedZone(isSelected ? null : z)}
                  className="cursor-pointer"
                >
                  <rect
                    x={pos.x}
                    y={pos.y}
                    width={pos.w}
                    height={pos.h}
                    rx="6"
                    className={`${color.bg} transition-all`}
                    opacity={isSelected ? "0.9" : "0.7"}
                    stroke={isSelected ? "#0A1628" : "transparent"}
                    strokeWidth="2"
                  />
                  <text
                    x={pos.x + pos.w / 2}
                    y={pos.y + pos.h / 2 - 5}
                    textAnchor="middle"
                    fontSize="11"
                    fill="white"
                    fontWeight="bold"
                  >
                    {z.zone_code.replace("_", " ")}
                  </text>
                  <text
                    x={pos.x + pos.w / 2}
                    y={pos.y + pos.h / 2 + 10}
                    textAnchor="middle"
                    fontSize="9"
                    fill="white"
                    opacity="0.9"
                  >
                    {z.occupancy_percent}%
                  </text>
                </g>
              );
            })}

            {/* Compass */}
            <g transform="translate(450, 280)">
              <circle cx="0" cy="0" r="20" fill="none" stroke="#0A1628" strokeWidth="0.5" opacity="0.3" />
              <text x="0" y="-25" textAnchor="middle" fontSize="10" fill="#0A1628" fontWeight="bold">N</text>
              <line x1="0" y1="-15" x2="0" y2="15" stroke="#C8553D" strokeWidth="1" />
            </g>
          </svg>

          <p className="text-xs text-center text-ink-700/60 mt-4">
            Click any zone to see details
          </p>
        </div>

        {/* Zone detail panel */}
        {selectedZone && (
          <div className="card-edit p-6 mb-6 fade-up">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="eyebrow text-sienna-500 mb-1">Selected zone</div>
                <h3 className="font-display text-3xl text-ink-900">{selectedZone.zone_name}</h3>
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded ${getZoneColor(selectedZone.occupancy_percent).solid} text-white`}>
                {selectedZone.occupancy_percent > 85 ? "Full" : selectedZone.occupancy_percent > 65 ? "Busy" : "Open"}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <Detail label="Capacity" value={selectedZone.total_capacity} />
              <Detail label="Occupied" value={selectedZone.current_occupied} />
              <Detail label="Available" value={selectedZone.available_slots} accent />
            </div>

            <div className="mt-4 h-2 bg-ink-900/5 rounded-full overflow-hidden">
              <div
                className={`h-full ${getZoneColor(selectedZone.occupancy_percent).solid}`}
                style={{ width: `${selectedZone.occupancy_percent}%` }}
              />
            </div>

            <div className="mt-4 text-sm text-ink-700">
              {selectedZone.total_reports || 0} reports in this zone
            </div>
          </div>
        )}

        {/* All zones list */}
        <div className="space-y-3 fade-up" style={{animationDelay: "0.2s"}}>
          <div className="eyebrow text-ink-900/60 mb-2">All zones</div>
          {zones.map((z) => {
            const color = getZoneColor(z.occupancy_percent || 0);
            return (
              <div key={z.zone_code} className="card-edit p-4 flex items-center gap-4">
                <div className={`w-10 h-10 rounded-lg ${color.solid} flex items-center justify-center flex-shrink-0`}>
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-ink-900 text-sm">{z.zone_name}</div>
                  <div className="text-xs text-ink-700/60">
                    {z.available_slots} of {z.total_capacity} slots available
                  </div>
                </div>
                <div className={`font-mono font-bold ${color.text}`}>
                  {z.occupancy_percent}%
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function Detail({ label, value, accent }) {
  return (
    <div>
      <div className="text-xs text-ink-700/60 uppercase tracking-wider font-medium mb-1">{label}</div>
      <div className={`font-display text-2xl ${accent ? "text-sienna-500" : "text-ink-900"}`}>{value}</div>
    </div>
  );
}
