import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  HelpCircle,
  Map as MapIcon,
  Maximize2,
  MessageSquareHeart,
  Navigation,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ambientAudio } from './audio/ambientAudio';
import { Minimap } from './components/Minimap';
import { MuseumCanvas, type CameraTarget, type TableId } from './components/MuseumCanvas';
import {
  BooksModal,
  ExhibitModal,
  GuestbookModal,
  HandbookModal,
  HelpModal,
  QuizModal,
  SitesDrawer,
} from './components/Overlays';
import { EXHIBITS, ZONES, type ExhibitItem, type ZoneInfo } from './data/museumData';
import './App.css';

type ActiveOverlay = 'none' | 'sites' | 'quiz' | 'guestbook' | 'help' | 'handbook' | 'books';

function detectZoneId(x: number, z: number): string {
  if (z > 12) return 'courtyard';
  if (z < -16) return 'sanctuary';
  if (z >= -1 && x < 0) return 'bay1';
  if (z >= -1 && x >= 0) return 'bay2';
  if (z < -1 && x < 0) return 'bay3';
  return 'bay4';
}

export function App() {
  const [entered, setEntered] = useState(false);
  const [pointerLock, setPointerLock] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [showMinimap, setShowMinimap] = useState(true);
  const [guidedIndex, setGuidedIndex] = useState<number | null>(null);

  const [playerPose, setPlayerPose] = useState({ x: 0, z: 24, yaw: 0 });
  const [currentZoneId, setCurrentZoneId] = useState('courtyard');
  const [cameraTarget, setCameraTarget] = useState<CameraTarget | null>(null);

  const [hoveredExhibit, setHoveredExhibit] = useState<ExhibitItem | null>(null);
  const [hoveredTable, setHoveredTable] = useState<TableId | null>(null);
  const [selectedExhibit, setSelectedExhibit] = useState<ExhibitItem | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(() => new Set());
  const [autoOpenedQuiz, setAutoOpenedQuiz] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<ActiveOverlay>('none');

  const currentZone = ZONES.find((z) => z.id === currentZoneId) ?? ZONES[0];
  const anyModalOpen = selectedExhibit !== null || activeOverlay !== 'none' || !entered;

  const viewedPedestalCount = EXHIBITS.filter(
    (e) => e.type === 'pedestal' && discoveredIds.has(e.id)
  ).length;
  const viewedWallCount = EXHIBITS.filter(
    (e) => e.type === 'wall' && discoveredIds.has(e.id)
  ).length;

  const teleportToZone = useCallback((zone: ZoneInfo) => {
    setCameraTarget({
      position: zone.spawn,
      lookAt: zone.lookAt,
      timestamp: Date.now(),
    });
    setCurrentZoneId(zone.id);
  }, []);

  const navigateToExhibit = useCallback((ex: ExhibitItem) => {
    setActiveOverlay('none');
    // Calculate a comfortable viewing position ~2.8m in front of the exhibit
    const dist = ex.type === 'wall' ? 3.2 : 2.6;
    const vx = ex.position[0] + Math.sin(ex.rotationY) * dist;
    const vz = ex.position[2] + Math.cos(ex.rotationY) * dist;
    setCameraTarget({
      position: [vx, 1.7, vz],
      lookAt: [ex.position[0], ex.type === 'wall' ? 2.1 : 1.4, ex.position[2]],
      timestamp: Date.now(),
    });
    setCurrentZoneId(ex.zoneId);
    // Mark as discovered and open its detail modal
    setSelectedExhibit(ex);
    setDiscoveredIds((prev) => {
      if (prev.has(ex.id)) return prev;
      const next = new Set(prev);
      next.add(ex.id);
      return next;
    });
  }, []);

  const handleSelectTable = useCallback((tableId: TableId) => {
    setActiveOverlay(tableId === 'handbook-table' ? 'handbook' : 'books');
  }, []);

  const handleCloseExhibitModal = useCallback(() => {
    setSelectedExhibit(null);
    if (discoveredIds.size >= EXHIBITS.length && !autoOpenedQuiz) {
      setAutoOpenedQuiz(true);
      setActiveOverlay('quiz');
    }
  }, [discoveredIds.size, autoOpenedQuiz]);

  const handlePlayerMove = useCallback((x: number, z: number, yaw: number) => {
    setPlayerPose({ x, z, yaw });
    const detected = detectZoneId(x, z);
    setCurrentZoneId((prev) => (prev !== detected ? detected : prev));
  }, []);

  const handleSelectExhibit = useCallback((ex: ExhibitItem) => {
    setSelectedExhibit(ex);
    setDiscoveredIds((prev) => {
      if (prev.has(ex.id)) return prev;
      const next = new Set(prev);
      next.add(ex.id);
      return next;
    });
  }, []);

  const toggleSound = () => {
    const playing = ambientAudio.toggle();
    setSoundOn(playing);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const startGuidedTour = () => {
    setEntered(true);
    setGuidedIndex(0);
    teleportToZone(ZONES[0]);
  };

  const stepGuidedTour = (delta: number) => {
    if (guidedIndex === null) return;
    const nextIdx = (guidedIndex + delta + ZONES.length) % ZONES.length;
    setGuidedIndex(nextIdx);
    teleportToZone(ZONES[nextIdx]);
  };

  // Sync Escape key closing overlays cleanly
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedExhibit) handleCloseExhibitModal();
        else if (activeOverlay !== 'none') setActiveOverlay('none');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedExhibit, activeOverlay, handleCloseExhibitModal]);

  return (
    <div className="app-root">
      {/* 3D First-Person Viewport */}
      <MuseumCanvas
        pointerLockEnabled={pointerLock}
        onPointerLockChange={setPointerLock}
        onSelectExhibit={handleSelectExhibit}
        onHoverExhibit={setHoveredExhibit}
        onSelectTable={handleSelectTable}
        onHoverTable={setHoveredTable}
        onPlayerMove={handlePlayerMove}
        cameraTarget={cameraTarget}
        modalOpen={anyModalOpen}
      />

      {/* Welcome Gate Overlay */}
      {!entered && (
        <div className="welcome-overlay">
          <div className="welcome-card">
            <div className="welcome-portrait-wrap">
              <img
                src="/images/exhibits/ban-tuyen-ngon-3d.jpg"
                alt="Chủ tịch Hồ Chí Minh"
                className="welcome-portrait-img"
              />
            </div>
            <div className="welcome-emblem">✦ KHÔNG GIAN VĂN HÓA HỒ CHÍ MINH 3D ✦</div>
            <h1 className="welcome-title">Hành Trình Ánh Sáng</h1>
            <p className="welcome-subtitle">
              Kiến trúc bảo tàng mở theo góc nhìn thứ nhất · Trục dòng thời gian 1890 – 1969 · Kết
              nối 23 di tích Quốc gia
            </p>

            <div className="welcome-zones-preview">
              {ZONES.map((z) => (
                <div key={z.id} className="welcome-zone-chip">
                  <span className="chip-era">{z.era}</span>
                  <strong>{z.shortName}</strong>
                </div>
              ))}
            </div>

            <div className="welcome-actions">
              <button className="btn-primary btn-lg" onClick={() => setEntered(true)}>
                <Compass size={18} /> Tự do khám phá 3D
              </button>
              <button className="btn-secondary btn-lg" onClick={startGuidedTour}>
                <Play size={18} /> Tham quan dẫn đường
              </button>
            </div>

            <p className="welcome-controls-note">
              Điều khiển: <strong>W A S D</strong> hoặc <strong>Mũi tên</strong> để đi ·{' '}
              <strong>Kéo chuột / Chạm</strong> để nhìn quanh · <strong>Nhấn sàn</strong> để bước
              tới · <strong>Nhấn hiện vật</strong> để xem tư liệu
            </p>
          </div>
        </div>
      )}

      {/* Active HUD */}
      {entered && (
        <>
          {/* Top-Left Zone & Progress Badge */}
          <div className="hud-top-left">
            <div className="brand-pill">
              <span className="brand-dot" />
              <span>HÀNH TRÌNH ÁNH SÁNG 3D</span>
            </div>
            <div className="zone-card">
              <div className="zone-era-tag" style={{ backgroundColor: currentZone.color }}>
                {currentZone.era}
              </div>
              <div className="zone-name">{currentZone.name}</div>
              <div className="progress-row">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${(discoveredIds.size / EXHIBITS.length) * 100}%` }}
                  />
                </div>
                <span>
                  {discoveredIds.size}/{EXHIBITS.length}
                </span>
              </div>
              <div className="progress-subrow">
                Hiện vật 3D: <strong>{viewedPedestalCount}/8</strong> · Sự kiện tường:{' '}
                <strong>{viewedWallCount}/8</strong>
              </div>
            </div>
          </div>

          {/* Top-Right Action Toolbar */}
          <div className="hud-top-right">
            <button
              className={`tool-btn ${pointerLock ? 'active' : ''}`}
              onClick={() => setPointerLock((p) => !p)}
              title="Bật/Tắt khóa chuột FPS"
            >
              <Crosshair size={17} />
              <span>{pointerLock ? 'Đang khóa FPS (ESC thoát)' : 'Khóa chuột FPS'}</span>
            </button>

            <button
              className={`tool-btn ${guidedIndex !== null ? 'active' : ''}`}
              onClick={() =>
                guidedIndex === null ? startGuidedTour() : setGuidedIndex(null)
              }
              title="Tham quan dẫn đường"
            >
              <Navigation size={17} />
              <span>Dẫn đường</span>
            </button>

            <button
              className="tool-btn"
              onClick={() => setActiveOverlay('sites')}
              title="23 Di tích Quốc gia (hochiminh.vn)"
            >
              <MapIcon size={17} />
              <span>23 Di tích</span>
            </button>

            <button
              className={`tool-btn ${discoveredIds.size >= EXHIBITS.length ? 'active' : ''}`}
              onClick={() => setActiveOverlay('quiz')}
              title="Khảo thí 10 câu hỏi & Nhận Giấy Chứng Nhận"
            >
              <Award size={17} />
              <span>Chứng nhận ({discoveredIds.size}/16)</span>
            </button>

            <button
              className="tool-btn"
              onClick={() => setActiveOverlay('guestbook')}
              title="Sổ lưu bút cảm nghĩ"
            >
              <MessageSquareHeart size={17} />
              <span>Lưu bút</span>
            </button>

            <button
              className={`tool-icon-btn ${soundOn ? 'active' : ''}`}
              onClick={toggleSound}
              title="Bật/Tắt nhạc nền ngũ cung"
            >
              {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>

            <button
              className={`tool-icon-btn ${showMinimap ? 'active' : ''}`}
              onClick={() => setShowMinimap((s) => !s)}
              title="Hiện/Ẩn Sơ đồ"
            >
              <Compass size={18} />
            </button>

            <button
              className="tool-icon-btn"
              onClick={() => setActiveOverlay('help')}
              title="Hướng dẫn điều khiển"
            >
              <HelpCircle size={18} />
            </button>

            <button
              className="tool-icon-btn"
              onClick={toggleFullscreen}
              title="Toàn màn hình"
            >
              <Maximize2 size={18} />
            </button>
          </div>

          {/* Center Crosshair & Exhibit / Reading Table Hover Prompt */}
          {!anyModalOpen && (
            <div className={`crosshair ${hoveredExhibit || hoveredTable ? 'targeting' : ''}`}>
              <div className="crosshair-dot" />
              {hoveredExhibit && (
                <div className="hover-prompt">
                  <img
                    src={hoveredExhibit.imageUrl}
                    alt={hoveredExhibit.title}
                    className="hover-thumb"
                  />
                  <div className="hover-prompt-text">
                    <span className="hover-year">{hoveredExhibit.year}</span>
                    <strong>{hoveredExhibit.title}</strong>
                    <small>Nhấn chuột hoặc phím E để xem ảnh & tư liệu</small>
                  </div>
                </div>
              )}
              {!hoveredExhibit && hoveredTable && (
                <div className="hover-prompt">
                  <div className="hover-prompt-text">
                    <span className="hover-year">TÀI LIỆU THAM KHẢO (TỰ CHỌN)</span>
                    <strong>
                      {hoveredTable === 'handbook-table'
                        ? 'Sổ Tay Xây Dựng Không Gian Văn Hóa HCM'
                        : 'Tủ Sách Điện Tử Về Bác Hồ (7 đầu sách)'}
                    </strong>
                    <small>Nhấn chuột hoặc phím E để mở đọc trực tuyến</small>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Guided Tour Banner */}
          {guidedIndex !== null && (
            <div className="guided-banner">
              <button className="guided-nav" onClick={() => stepGuidedTour(-1)}>
                <ChevronLeft size={18} />
              </button>
              <div className="guided-text">
                <div className="guided-step">
                  Điểm dừng {guidedIndex + 1}/{ZONES.length} · {ZONES[guidedIndex].name}
                </div>
                <p>{ZONES[guidedIndex].description}</p>
              </div>
              <button className="guided-nav" onClick={() => stepGuidedTour(1)}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* Bottom-Left 2D Architectural Minimap */}
          {showMinimap && (
            <div className="hud-bottom-left">
              <Minimap
                playerX={playerPose.x}
                playerZ={playerPose.z}
                playerYaw={playerPose.yaw}
                currentZoneId={currentZoneId}
                onSelectZone={(z) => {
                  setGuidedIndex(null);
                  teleportToZone(z);
                }}
              />
            </div>
          )}

          {/* Bottom Zone Quick-Jump Bar */}
          <div className="hud-bottom-dock">
            {ZONES.map((z) => (
              <button
                key={z.id}
                className={`dock-pill ${z.id === currentZoneId ? 'active' : ''}`}
                onClick={() => {
                  setGuidedIndex(null);
                  teleportToZone(z);
                }}
              >
                <span className="dock-era">{z.era}</span>
                <span>{z.shortName}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* Modals & Drawers */}
      {selectedExhibit && (
        <ExhibitModal
          exhibit={selectedExhibit}
          discoveredCount={discoveredIds.size}
          totalCount={EXHIBITS.length}
          onClose={handleCloseExhibitModal}
        />
      )}
      {activeOverlay === 'sites' && <SitesDrawer onClose={() => setActiveOverlay('none')} />}
      {activeOverlay === 'quiz' && (
        <QuizModal
          discoveredIds={discoveredIds}
          onNavigateToExhibit={navigateToExhibit}
          onClose={() => setActiveOverlay('none')}
        />
      )}
      {activeOverlay === 'guestbook' && (
        <GuestbookModal onClose={() => setActiveOverlay('none')} />
      )}
      {activeOverlay === 'help' && <HelpModal onClose={() => setActiveOverlay('none')} />}
      {activeOverlay === 'handbook' && <HandbookModal onClose={() => setActiveOverlay('none')} />}
      {activeOverlay === 'books' && <BooksModal onClose={() => setActiveOverlay('none')} />}
    </div>
  );
}

export default App;
