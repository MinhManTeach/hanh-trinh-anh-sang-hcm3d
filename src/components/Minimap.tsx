import React from 'react';
import { ZONES, type ZoneInfo } from '../data/museumData';

interface MinimapProps {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  currentZoneId: string;
  onSelectZone: (zone: ZoneInfo) => void;
}

export const Minimap: React.FC<MinimapProps> = ({
  playerX,
  playerZ,
  playerYaw,
  currentZoneId,
  onSelectZone,
}) => {
  // Map world coordinates: x in [-16, 16], z in [-34, 30] -> SVG 160x220
  const toSvgX = (x: number) => ((x + 16) / 32) * 140 + 10;
  const toSvgY = (z: number) => ((z + 34) / 64) * 200 + 10;

  const px = toSvgX(playerX);
  const py = toSvgY(playerZ);
  // Convert Three.js yaw (0 = -Z = up in SVG) to degrees
  const deg = (-playerYaw * 180) / Math.PI;

  return (
    <div className="minimap-card">
      <div className="minimap-header">
        <span>SƠ ĐỒ KHÔNG GIAN</span>
        <span className="minimap-hint">Nhấn để di chuyển</span>
      </div>
      <svg viewBox="0 0 160 220" className="minimap-svg">
        {/* Sanctuary Octagon (z: -33..-16) */}
        <polygon
          points="52,14 108,14 125,35 125,58 108,68 52,68 35,58 35,35"
          fill="rgba(122, 28, 28, 0.22)"
          stroke="#C89B3C"
          strokeWidth="1.2"
        />

        {/* Main Gallery 4 Bays + Spine (z: -16..12) */}
        <rect
          x="14"
          y="68"
          width="132"
          height="88"
          rx="4"
          fill="rgba(246, 241, 231, 0.12)"
          stroke="rgba(200, 155, 60, 0.55)"
          strokeWidth="1.2"
        />
        {/* Central Spine */}
        <rect x="64" y="68" width="32" height="88" fill="rgba(140, 29, 24, 0.22)" />
        {/* Bay divider line */}
        <line x1="14" y1="112" x2="60" y2="112" stroke="rgba(200,155,60,0.45)" strokeWidth="1" />
        <line x1="100" y1="112" x2="146" y2="112" stroke="rgba(200,155,60,0.45)" strokeWidth="1" />

        {/* Courtyard (z: 12..29) */}
        <rect
          x="14"
          y="156"
          width="132"
          height="52"
          rx="4"
          fill="rgba(43, 91, 78, 0.28)"
          stroke="rgba(200, 155, 60, 0.45)"
          strokeWidth="1"
        />
        {/* Lotus ponds */}
        <rect x="20" y="164" width="34" height="36" rx="3" fill="rgba(38, 89, 82, 0.65)" />
        <rect x="106" y="164" width="34" height="36" rx="3" fill="rgba(38, 89, 82, 0.65)" />

        {/* Zone Teleport Pins */}
        {ZONES.map((z) => {
          const zx = toSvgX(z.spawn[0]);
          const zy = toSvgY(z.spawn[2]);
          const active = z.id === currentZoneId;
          return (
            <g
              key={z.id}
              className="minimap-pin"
              onClick={() => onSelectZone(z)}
              style={{ cursor: 'pointer' }}
            >
              <circle
                cx={zx}
                cy={zy}
                r={active ? 6.5 : 4.5}
                fill={active ? '#C89B3C' : '#FAF5EB'}
                stroke="#8C1D18"
                strokeWidth="1.5"
              />
              <title>{z.name}</title>
            </g>
          );
        })}

        {/* Player Viewing Cone & Position */}
        <g transform={`translate(${px}, ${py}) rotate(${deg})`}>
          <path d="M 0 0 L -11 -22 A 24 24 0 0 1 11 -22 Z" fill="rgba(255, 214, 102, 0.35)" />
          <circle cx="0" cy="0" r="4.5" fill="#FFD166" stroke="#241812" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  );
};
