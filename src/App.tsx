import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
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
type IntroStage = 'splash' | 'gate' | 'walking' | 'entered';

function detectZoneId(x: number, z: number): string {
  if (z > 12) return 'courtyard';
  if (z < -16) return 'sanctuary';
  if (z >= -1 && x < 0) return 'bay1';
  if (z >= -1 && x >= 0) return 'bay2';
  if (z < -1 && x < 0) return 'bay3';
  return 'bay4';
}

export function App() {
  const [introStage, setIntroStage] = useState<IntroStage>('splash');
  const entered = introStage === 'entered';
  const walkTimersRef = useRef<number[]>([]);
  const virtualMoveRef = useRef({ forward: 0, right: 0 });
  const [pointerLock, setPointerLock] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [visitCount, setVisitCount] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/visits')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.count === 'number') setVisitCount(d.count);
      })
      .catch(() => {});
  }, []);

  // Attempt to start military march on outermost splash page; unlock on first user tap
  useEffect(() => {
    if (introStage !== 'splash') return;
    ambientAudio.startMarch(() => setSoundOn(false));
    setSoundOn(true);

    const unlock = () => {
      if (!ambientAudio.getPlaying()) {
        ambientAudio.startMarch(() => setSoundOn(false));
        setSoundOn(true);
      }
      window.removeEventListener('pointerdown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [introStage]);
  const [showMinimap, setShowMinimap] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 768 : true
  );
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

  const clearWalkTimers = useCallback(() => {
    walkTimersRef.current.forEach((id) => window.clearTimeout(id));
    walkTimersRef.current = [];
  }, []);

  useEffect(() => clearWalkTimers, [clearWalkTimers]);

  const finishEntranceWalk = useCallback(
    (guided: boolean) => {
      clearWalkTimers();
      setIntroStage('entered');
      setGuidedIndex(guided ? 0 : null);
      teleportToZone(ZONES[0]);
    },
    [clearWalkTimers, teleportToZone]
  );

  const startEntranceWalk = useCallback(
    (guided: boolean) => {
      if (introStage !== 'gate') return;
      clearWalkTimers();
      setIntroStage('walking');

      try {
        if (!sessionStorage.getItem('hcm3d_visit_counted')) {
          sessionStorage.setItem('hcm3d_visit_counted', '1');
          fetch('/api/visits', { method: 'POST' })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
              if (d && typeof d.count === 'number') setVisitCount(d.count);
            })
            .catch(() => {});
        }
      } catch {
        // ignore sessionStorage errors
      }

      // Position camera at the courtyard entrance threshold behind the overlay
      setCameraTarget({
        position: [0, 1.7, 28],
        lookAt: [0, 1.7, 14],
        timestamp: Date.now(),
      });

      // Step forward into the exhibition courtyard as the doorway fades into 3D
      const stepInTimer = window.setTimeout(() => {
        teleportToZone(ZONES[0]);
      }, 1300);

      const completeTimer = window.setTimeout(() => {
        setIntroStage('entered');
        setGuidedIndex(guided ? 0 : null);
      }, 2600);

      walkTimersRef.current = [stepInTimer, completeTimer];
    },
    [introStage, clearWalkTimers, teleportToZone]
  );

  const startGuidedTour = () => {
    if (introStage === 'gate') {
      startEntranceWalk(true);
      return;
    }
    setIntroStage('entered');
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
        virtualMoveRef={virtualMoveRef}
      />

      {/* Welcome Banner (Uncle Ho & Soldiers) with "Lối vào" button */}
      {introStage === 'splash' && (
        <div className="splash-overlay">
          <img
            src="/images/splash-banner.jpg"
            alt=""
            aria-hidden="true"
            className="entrance-photo-backdrop"
          />
          <img
            src="/images/splash-banner.jpg"
            alt="Ban Chỉ Huy Quân Sự Xã Thạnh An - Không Gian Văn Hóa Hồ Chí Minh"
            className="splash-banner-img"
          />
          <button
            type="button"
            className="splash-music-btn"
            onClick={(e) => {
              e.stopPropagation();
              if (soundOn) {
                ambientAudio.stop();
                setSoundOn(false);
              } else {
                ambientAudio.startMarch();
                setSoundOn(true);
              }
            }}
            title="Nhạc nền: Thanh niên làm theo lời Bác (Quân nhạc · CC BY-SA 4.0)"
            aria-label={soundOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
          >
            {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            <span>{soundOn ? 'Nhạc nền: Bật' : 'Bật nhạc nền'}</span>
          </button>
          <button
            type="button"
            className="splash-enter-btn"
            onClick={() => {
              if (!soundOn) {
                ambientAudio.startMarch();
                setSoundOn(true);
              }
              setIntroStage('gate');
            }}
          >
            <Compass size={19} />
            <span>Lối vào</span>
          </button>
        </div>
      )}

      {/* Entrance Gate & Walk-In Overlay */}
      {introStage !== 'entered' && introStage !== 'splash' && (
        <div
          className={`entrance-overlay ${introStage === 'walking' ? 'is-walking' : ''}`}
        >
          <div className="entrance-photo-stage">
            <img
              src="/images/entrance-gate.jpg"
              alt=""
              aria-hidden="true"
              className="entrance-photo-backdrop"
            />
            <img
              src="/images/entrance-gate.jpg"
              alt="Ban Chỉ Huy Quân Sự Xã Thạnh An - Cổng vào triển lãm"
              className="entrance-photo-img"
            />
            <div className="entrance-vignette" />
            <div className="entrance-doorway-glow" />

            {introStage === 'gate' && (
              <button
                type="button"
                className="entrance-door-hotspot"
                onClick={() => startEntranceWalk(false)}
                aria-label="Bước qua cổng chính vào khuôn viên triển lãm"
              >
                <span className="hotspot-pulse" />
                <span className="hotspot-label">Nhấn vào lối đi để bước vào</span>
              </button>
            )}
          </div>

          {introStage === 'gate' && (
            <div className="entrance-panel">
              {visitCount !== null && (
                <div className="entrance-visit-badge">
                  🏛️ Đã có <strong>{visitCount.toLocaleString('vi-VN')}</strong> lượt vào tham quan
                </div>
              )}
              <h1 className="entrance-title">Hành Trình Ánh Sáng</h1>
              <p className="entrance-subtitle">
                Bước qua cổng trụ sở để tiến vào khuôn viên triển lãm 3D theo dòng thời gian{' '}
                <span className="nowrap-years">1890 – 1969</span>
              </p>

              <div className="welcome-actions">
                <button
                  className="btn-primary btn-lg"
                  onClick={() => startEntranceWalk(false)}
                >
                  <Compass size={18} /> Bước vào tham quan
                </button>
                <button className="btn-secondary btn-lg" onClick={startGuidedTour}>
                  <Play size={18} /> Tham quan dẫn đường
                </button>
              </div>
            </div>
          )}

          {introStage === 'walking' && (
            <div className="entrance-walking-hud">
              <div className="walking-pill">
                <span className="walking-dot" />
                <span>Đang bước vào khuôn viên triển lãm...</span>
              </div>
              <button
                type="button"
                className="walking-skip-btn"
                onClick={() => finishEntranceWalk(false)}
              >
                Bỏ qua
              </button>
            </div>
          )}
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
              className={`tool-btn fps-lock-btn ${pointerLock ? 'active' : ''}`}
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
                <button
                  type="button"
                  className="hover-prompt"
                  onClick={() => handleSelectExhibit(hoveredExhibit)}
                >
                  <img
                    src={hoveredExhibit.imageUrl}
                    alt={hoveredExhibit.title}
                    className="hover-thumb"
                  />
                  <div className="hover-prompt-text">
                    <span className="hover-year">{hoveredExhibit.year}</span>
                    <strong>{hoveredExhibit.title}</strong>
                    <small>Chạm hoặc nhấn chuột / phím E để xem tư liệu</small>
                  </div>
                </button>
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

          {/* Mobile Virtual D-Pad for Walking */}
          {!anyModalOpen && (
            <div className="mobile-dpad" aria-label="Bộ điều khiển di chuyển">
              <button
                type="button"
                className="dpad-btn dpad-up"
                aria-label="Đi tới"
                onPointerDown={(e) => {
                  e.preventDefault();
                  virtualMoveRef.current.forward = 1;
                }}
                onPointerUp={() => {
                  virtualMoveRef.current.forward = 0;
                }}
                onPointerLeave={() => {
                  virtualMoveRef.current.forward = 0;
                }}
                onPointerCancel={() => {
                  virtualMoveRef.current.forward = 0;
                }}
              >
                <ChevronUp size={20} />
              </button>
              <button
                type="button"
                className="dpad-btn dpad-left"
                aria-label="Sang trái"
                onPointerDown={(e) => {
                  e.preventDefault();
                  virtualMoveRef.current.right = -1;
                }}
                onPointerUp={() => {
                  virtualMoveRef.current.right = 0;
                }}
                onPointerLeave={() => {
                  virtualMoveRef.current.right = 0;
                }}
                onPointerCancel={() => {
                  virtualMoveRef.current.right = 0;
                }}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="dpad-btn dpad-right"
                aria-label="Sang phải"
                onPointerDown={(e) => {
                  e.preventDefault();
                  virtualMoveRef.current.right = 1;
                }}
                onPointerUp={() => {
                  virtualMoveRef.current.right = 0;
                }}
                onPointerLeave={() => {
                  virtualMoveRef.current.right = 0;
                }}
                onPointerCancel={() => {
                  virtualMoveRef.current.right = 0;
                }}
              >
                <ChevronRight size={20} />
              </button>
              <button
                type="button"
                className="dpad-btn dpad-down"
                aria-label="Đi lùi"
                onPointerDown={(e) => {
                  e.preventDefault();
                  virtualMoveRef.current.forward = -1;
                }}
                onPointerUp={() => {
                  virtualMoveRef.current.forward = 0;
                }}
                onPointerLeave={() => {
                  virtualMoveRef.current.forward = 0;
                }}
                onPointerCancel={() => {
                  virtualMoveRef.current.forward = 0;
                }}
              >
                <ChevronDown size={20} />
              </button>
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
