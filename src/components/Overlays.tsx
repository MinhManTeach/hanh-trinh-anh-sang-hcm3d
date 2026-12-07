import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  Lock,
  MapPin,
  MessageSquarePlus,
  Quote,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  BOOKS_ABOUT_BAC_HO,
  EXHIBITS,
  HANDBOOK_RESOURCE,
  HERITAGE_SITES_23,
  QUIZ_QUESTIONS,
  type ExhibitItem,
} from '../data/museumData';
import {
  renderCertificateBlob,
  renderCertificateDataUrl,
} from '../utils/certificateGenerator';
import {
  PRESET_REFLECTIONS,
  validateGuestbookInput,
} from '../utils/contentModeration';

/* 1. Exhibit Detail Modal */
interface ExhibitModalProps {
  exhibit: ExhibitItem;
  discoveredCount: number;
  totalCount: number;
  onClose: () => void;
}

export const ExhibitModal: React.FC<ExhibitModalProps> = ({
  exhibit,
  discoveredCount,
  totalCount,
  onClose,
}) => {
  const isAllDone = discoveredCount >= totalCount;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card exhibit-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Đóng">
          <X size={20} />
        </button>

        <div className="exhibit-badge-row">
          <span className="year-pill" style={{ backgroundColor: exhibit.accentColor }}>
            {exhibit.year}
          </span>
          <span className="type-pill">
            {exhibit.type === 'pedestal' ? 'Hiện vật 3D' : 'Sự kiện trên tường'}
          </span>
          <span className="location-pill">
            <MapPin size={14} /> {exhibit.locationRef}
          </span>
        </div>

        <h2 className="modal-title">{exhibit.title}</h2>
        <p className="modal-subtitle">{exhibit.subtitle}</p>

        <figure className="exhibit-photo-figure">
          <img
            src={exhibit.imageUrl}
            alt={exhibit.title}
            className="exhibit-photo-img"
          />
          <figcaption className="exhibit-photo-caption">
            {exhibit.imageCaption}
          </figcaption>
        </figure>

        <div className="exhibit-summary-box">{exhibit.summary}</div>

        <div className="exhibit-body">
          {exhibit.details.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {exhibit.quote && (
          <blockquote className="exhibit-quote">
            <Quote size={18} className="quote-icon" />
            <span>{exhibit.quote}</span>
          </blockquote>
        )}

        <div className="exhibit-footer">
          <span className="collected-tag">
            <CheckCircle2 size={16} /> Đã xem ({discoveredCount}/{totalCount})
          </span>
          <button className="btn-primary" onClick={onClose}>
            {isAllDone ? '🎉 Mở bộ câu hỏi nhận Chứng nhận' : 'Tiếp tục tham quan'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* 2. 23 National Heritage Sites Drawer */
interface SitesDrawerProps {
  onClose: () => void;
}

export const SitesDrawer: React.FC<SitesDrawerProps> = ({ onClose }) => {
  const [region, setRegion] = useState<'Tất cả' | 'Bắc' | 'Trung' | 'Nam'>('Tất cả');
  const filtered =
    region === 'Tất cả'
      ? HERITAGE_SITES_23
      : HERITAGE_SITES_23.filter((s) => s.region === region);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="drawer-card" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3>Mạng Lưới 23 Bảo Tàng & Di Tích 3D Quốc Gia</h3>
            <p>Nguồn tư liệu tổng hợp từ chuyên trang hochiminh.vn/bao-tang-3d</p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Đóng">
            <X size={20} />
          </button>
        </div>

        <div className="filter-tabs">
          {(['Tất cả', 'Bắc', 'Trung', 'Nam'] as const).map((r) => (
            <button
              key={r}
              className={`filter-tab ${region === r ? 'active' : ''}`}
              onClick={() => setRegion(r)}
            >
              {r === 'Tất cả' ? `Tất cả (${HERITAGE_SITES_23.length})` : `Miền ${r}`}
            </button>
          ))}
        </div>

        <div className="sites-list">
          {filtered.map((site) => (
            <div key={site.id} className="site-item">
              {site.imageUrl ? (
                <img
                  src={site.imageUrl}
                  alt={site.name}
                  className="site-thumb"
                  loading="lazy"
                />
              ) : (
                <div className="site-num">{String(site.id).padStart(2, '0')}</div>
              )}
              <div className="site-info">
                <div className="site-name-row">
                  <strong>
                    {String(site.id).padStart(2, '0')}. {site.name}
                  </strong>
                  <span className={`region-tag region-${site.region}`}>{site.region}</span>
                </div>
                <p>{site.highlight}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="drawer-footer">
          <a
            href="https://hochiminh.vn/bao-tang-3d"
            target="_blank"
            rel="noreferrer"
            className="btn-primary link-btn"
          >
            Mở Cổng Bảo tàng 3D Quốc gia <ExternalLink size={15} />
          </a>
        </div>
      </div>
    </div>
  );
};

/* 3. Quiz & Certificate of Completion Modal */
interface QuizModalProps {
  discoveredIds: Set<string>;
  onNavigateToExhibit: (exhibit: ExhibitItem) => void;
  onClose: () => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  discoveredIds,
  onNavigateToExhibit,
  onClose,
}) => {
  const [fullName, setFullName] = useState(() => localStorage.getItem('hcm3d_cert_name') || '');
  const [dob, setDob] = useState(() => localStorage.getItem('hcm3d_cert_dob') || '');
  const [organization, setOrganization] = useState(
    () => localStorage.getItem('hcm3d_cert_org') || ''
  );
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [certDataUrl, setCertDataUrl] = useState<string | null>(null);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  const issueNumber = useMemo(() => {
    const saved = sessionStorage.getItem('hcm3d_issue_no');
    if (saved) return saved;
    const num = `${Math.floor(10 + Math.random() * 89)}/HTAS-3D`;
    sessionStorage.setItem('hcm3d_issue_no', num);
    return num;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('hcm3d_cert_name', fullName);
      localStorage.setItem('hcm3d_cert_dob', dob);
      localStorage.setItem('hcm3d_cert_org', organization);
    } catch {
      // ignore storage errors
    }
  }, [fullName, dob, organization]);

  const pedestals = EXHIBITS.filter((e) => e.type === 'pedestal');
  const wallEvents = EXHIBITS.filter((e) => e.type === 'wall');
  const viewedPedestals = pedestals.filter((e) => discoveredIds.has(e.id));
  const viewedWalls = wallEvents.filter((e) => discoveredIds.has(e.id));

  const unlockedQuiz = discoveredIds.size >= EXHIBITS.length;
  const unviewedItems = EXHIBITS.filter((e) => !discoveredIds.has(e.id));

  const answeredCount = Object.keys(answers).length;
  const score = QUIZ_QUESTIONS.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const allCorrect = score === QUIZ_QUESTIONS.length;
  const hasPersonalInfo = fullName.trim().length > 0 && dob.trim().length > 0;

  // Render or update certificate preview whenever 10/10 is reached
  useEffect(() => {
    if (!unlockedQuiz || !allCorrect) {
      setCertDataUrl(null);
      return;
    }
    let cancelled = false;
    renderCertificateDataUrl({
      fullName: fullName.trim() || 'Phạm Minh Mẫn',
      dob: dob.trim() || '01/01/2000',
      organization: organization.trim(),
      issueDate: new Date(),
      issueNumber,
    }).then((url) => {
      if (!cancelled) setCertDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [unlockedQuiz, allCorrect, fullName, dob, organization, issueNumber]);

  const handleRetryWrong = () => {
    setAnswers((prev) => {
      const next: Record<number, number> = {};
      QUIZ_QUESTIONS.forEach((q) => {
        if (prev[q.id] === q.correctIndex) {
          next[q.id] = prev[q.id];
        }
      });
      return next;
    });
  };

  const handleDownloadCertificate = async () => {
    setDownloadFeedback(null);
    const certPayload = {
      fullName: fullName.trim() || 'Phạm Minh Mẫn',
      dob: dob.trim() || '01/01/2000',
      organization: organization.trim(),
      issueDate: new Date(),
      issueNumber,
    };
    const safeName = certPayload.fullName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9-_]+/g, '-');
    const fileName = `Giay-Chung-Nhan-HCM3D-${safeName}.png`;

    try {
      const blob = await renderCertificateBlob(certPayload);
      if (!blob) throw new Error('Blob failed');

      // 1. Mobile / Tablet: try native Web Share API with File first if supported on touch devices
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (isMobile && typeof navigator.share === 'function' && typeof File !== 'undefined') {
        try {
          const file = new File([blob], fileName, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: 'Giấy Chứng Nhận – Hành Trình Ánh Sáng 3D',
            });
            setDownloadFeedback('Đã mở bảng lưu/chia sẻ ảnh trên điện thoại.');
            return;
          }
        } catch (shareErr) {
          // If user cancelled share, stop; otherwise fall through to Blob download
          if (shareErr instanceof Error && shareErr.name === 'AbortError') return;
        }
      }

      // 2. Standard Blob ObjectURL download (much more reliable than data: URI on Android/Desktop)
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = fileName;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
      setDownloadFeedback(
        'Đã gửi lệnh tải xuống! Nếu dùng iPhone/Zalo không tự tải, hãy nhấn giữ trực tiếp vào ảnh bên dưới và chọn "Lưu ảnh".'
      );
    } catch {
      if (certDataUrl) {
        window.open(certDataUrl, '_blank', 'noopener');
      }
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Đóng">
          <X size={20} />
        </button>

        <div className="passport-banner">
          <Award size={30} />
          <div>
            <h3>Khảo Thí & Cấp Giấy Chứng Nhận Hoàn Thành</h3>
            <p>
              Hiện vật 3D: <strong>{viewedPedestals.length}</strong>/{pedestals.length} · Sự kiện
              trên tường: <strong>{viewedWalls.length}</strong>/{wallEvents.length} · Trắc nghiệm:{' '}
              <strong>{score}</strong>/{QUIZ_QUESTIONS.length} câu đúng
            </p>
          </div>
        </div>

        {/* Phase 1: Must inspect all 8 3D artifacts and all 8 wall events first */}
        {!unlockedQuiz && (
          <div className="unlock-gate-box">
            <div className="unlock-gate-header">
              <Lock size={22} className="unlock-icon" />
              <div>
                <h4>Hãy hoàn thành tham quan đủ 16/16 mục để mở bộ câu hỏi cấp Chứng nhận</h4>
                <p>
                  Bạn cần xem đủ <strong>8 hiện vật 3D</strong> và đọc đủ{' '}
                  <strong>8 sự kiện trên tường</strong>. Dưới đây là{' '}
                  <strong>{unviewedItems.length} mục</strong> bạn chưa xem (nhấn để di chuyển tới
                  ngay):
                </p>
              </div>
            </div>

            <div className="unviewed-grid">
              {unviewedItems.map((item) => (
                <button
                  key={item.id}
                  className="unviewed-chip"
                  onClick={() => onNavigateToExhibit(item)}
                >
                  <img src={item.imageUrl} alt={item.title} className="unviewed-thumb" />
                  <div className="unviewed-meta">
                    <span className="unviewed-badge">
                      {item.type === 'pedestal' ? 'Hiện vật 3D' : 'Sự kiện tường'} · {item.year}
                    </span>
                    <strong>{item.title}</strong>
                    <small>
                      <Compass size={12} /> Nhấn để đi tới xem ngay
                    </small>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Phase 2: All 16 items viewed -> Visitor Info Form + 10/10 Quiz + Certificate Download */}
        {unlockedQuiz && (
          <>
            <div className="unlocked-congrats-bar">
              <Sparkles size={20} />
              <span>
                Chúc mừng! Bạn đã xem đủ <strong>8/8 Hiện vật 3D</strong> và đọc đủ{' '}
                <strong>8/8 Sự kiện trên tường</strong>. Hãy điền thông tin cá nhân và trả lời đúng{' '}
                <strong>10/10 câu hỏi</strong> để nhận Giấy Chứng Nhận!
              </span>
            </div>

            {/* Personal Info Form for Certificate */}
            <div className="cert-form-card">
              <h4>1. Thông tin người nhận Giấy Chứng Nhận</h4>
              <div className="cert-form-grid">
                <div className="cert-field">
                  <label>Họ và tên (*)</label>
                  <input
                    type="text"
                    placeholder="Ví dụ: Phạm Minh Mẫn"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="cert-field">
                  <label>Ngày tháng năm sinh (*)</label>
                  <input
                    type="text"
                    placeholder="Ví dụ: 01/01/2000"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                  />
                </div>
                <div className="cert-field">
                  <label>Đơn vị / Trường lớp (Tùy chọn)</label>
                  <input
                    type="text"
                    placeholder="Ví dụ: TH Nguyễn Hiền"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Certificate Section when 10/10 achieved */}
            {allCorrect && certDataUrl && (
              <div className="certificate-showcase">
                <div className="certificate-showcase-header">
                  <div>
                    <h4>🎉 Chúc mừng bạn đã đạt 10/10 câu hỏi!</h4>
                    <p>
                      {hasPersonalInfo
                        ? 'Giấy chứng nhận của bạn đã sẵn sàng để tải về máy.'
                        : 'Hãy nhập đầy đủ Họ và tên & Ngày tháng năm sinh ở mục 1 phía trên để hiển thị đúng trên Giấy chứng nhận.'}
                    </p>
                  </div>
                  <button className="btn-gold-download" onClick={handleDownloadCertificate}>
                    <Download size={18} /> Tải Giấy Chứng Nhận Về Máy (.PNG)
                  </button>
                </div>

                <div className="certificate-preview-frame">
                  <img
                    src={certDataUrl}
                    alt="Giấy chứng nhận hoàn thành"
                    className="certificate-preview-img"
                  />
                </div>
                {downloadFeedback && (
                  <p className="download-feedback-note">{downloadFeedback}</p>
                )}
              </div>
            )}

            {/* 10 Questions List */}
            <div className="quiz-section-header">
              <h4>
                2. Bộ 10 Câu Hỏi Khảo Thí Lịch Sử ({score}/{QUIZ_QUESTIONS.length} câu đúng)
              </h4>
              {answeredCount > score && (
                <button className="btn-secondary btn-sm" onClick={handleRetryWrong}>
                  <RotateCcw size={15} /> Làm lại các câu sai
                </button>
              )}
            </div>

            <div className="quiz-list">
              {QUIZ_QUESTIONS.map((q, idx) => {
                const chosen = answers[q.id];
                const answered = chosen !== undefined;
                return (
                  <div key={q.id} className="quiz-item">
                    <p className="quiz-q">
                      <strong>Câu {idx + 1}:</strong> {q.question}
                    </p>
                    <div className="quiz-options">
                      {q.options.map((opt, oIdx) => {
                        let cls = 'quiz-opt';
                        if (answered) {
                          if (oIdx === q.correctIndex) cls += ' correct';
                          else if (oIdx === chosen) cls += ' wrong';
                        }
                        return (
                          <button
                            key={oIdx}
                            className={cls}
                            disabled={answered}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {answered && <p className="quiz-explain">{q.explanation}</p>}
                  </div>
                );
              })}
            </div>

            {answeredCount === QUIZ_QUESTIONS.length && !allCorrect && (
              <div className="retry-footer-banner">
                <span>
                  Bạn đã trả lời đúng <strong>{score}/10</strong> câu. Cần đạt tuyệt đối{' '}
                  <strong>10/10</strong> để xuất hiện Giấy chứng nhận hoàn thành!
                </span>
                <button className="btn-primary" onClick={handleRetryWrong}>
                  <RotateCcw size={16} /> Làm lại {10 - score} câu chưa đúng
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

/* 4. Guestbook / Reflection Wall Modal */
interface GuestEntry {
  id: string;
  author: string;
  unit?: string;
  message: string;
  date: string;
  isSample?: boolean;
}

const DEFAULT_ENTRIES: GuestEntry[] = [
  {
    id: 'sample-1',
    author: 'Phạm Minh Mẫn',
    unit: 'TH Nguyễn Hiền',
    message:
      'Hành trình tham quan Không gian Văn hóa Hồ Chí Minh 3D thật trang nghiêm và ý nghĩa, giúp mỗi chúng ta thêm trân trọng lịch sử, giữ gìn tinh thần đại đoàn kết dân tộc và học tập theo tư tưởng, đạo đức, phong cách của Bác.',
    date: '30/11/2026',
    isSample: true,
  },
];

interface GuestEntryWithStatus extends GuestEntry {
  status?: 'pending' | 'approved';
}

export const GuestbookModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [serverEntries, setServerEntries] = useState<GuestEntryWithStatus[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinBox, setShowPinBox] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [loadingServer, setLoadingServer] = useState(true);

  const [author, setAuthor] = useState('');
  const [unit, setUnit] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/guestbook')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.entries)) {
          setServerEntries(data.entries);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingServer(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const entries: GuestEntryWithStatus[] = useMemo(() => {
    return [...serverEntries, ...DEFAULT_ENTRIES];
  }, [serverEntries]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const check = validateGuestbookInput(`${author} ${unit}`, message);
    if (!check.allowed) {
      setErrorMsg(
        check.reason ||
          'Nội dung không phù hợp với quy tắc văn hóa của bảo tàng. Vui lòng kiểm tra lại.'
      );
      return;
    }

    try {
      const res = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: author.trim() || 'Khách tham quan',
          unit: unit.trim() || undefined,
          message: message.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'Không thể gửi lưu bút lúc này.');
        return;
      }
      if (isAdmin && data?.entry) {
        setServerEntries((prev) => [data.entry, ...prev]);
      }
      setAuthor('');
      setUnit('');
      setMessage('');
      setSuccessMsg(
        data?.message ||
          'Đã gửi lưu bút! Bài viết đang chờ Quản lý duyệt để hiển thị công khai.'
      );
    } catch {
      setErrorMsg('Không kết nối được máy chủ lưu bút. Vui lòng thử lại sau.');
    }
  };

  const handleUnlockAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    try {
      const res = await fetch(`/api/guestbook?adminPin=${encodeURIComponent(adminPin.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setPinError(data?.error || 'Mã PIN quản trị không đúng.');
        return;
      }
      setServerEntries(Array.isArray(data.entries) ? data.entries : []);
      setIsAdmin(true);
      setShowPinBox(false);
    } catch {
      setPinError('Không kết nối được máy chủ quản trị.');
    }
  };

  const handleModerate = async (id: string, action: 'approve' | 'hide') => {
    try {
      const res = await fetch('/api/guestbook', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action, adminPin: adminPin.trim() })
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.entries)) {
        setServerEntries(data.entries);
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteEntry = async (id: string) => {
    try {
      const res = await fetch('/api/guestbook', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, adminPin: adminPin.trim() })
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.entries)) {
        setServerEntries(data.entries);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Đóng">
          <X size={20} />
        </button>

        <div className="passport-banner">
          <MessageSquarePlus size={28} />
          <div>
            <h3>Sổ Vàng Lưu Niệm · Không Gian Văn Hóa Hồ Chí Minh</h3>
            <p>Nơi lưu giữ những tâm nguyện học tập, làm theo Bác và tinh thần đại đoàn kết dân tộc</p>
          </div>
        </div>

        <div className="moderation-policy-bar">
          <ShieldCheck size={18} className="policy-icon" />
          <span>
            <strong>Quy tắc văn hóa lưu bút:</strong> Hệ thống tự động chặn các từ ngữ thô tục,
            chửi thề, nội dung xuyên tạc lịch sử, kích động chính trị hoặc chia rẽ khối đại đoàn
            kết dân tộc Việt Nam.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="guest-form-v2">
          <div className="guest-form-row">
            <div className="cert-field">
              <label>Họ và tên người viết</label>
              <input
                type="text"
                placeholder="Ví dụ: Phạm Minh Mẫn"
                value={author}
                onChange={(e) => {
                  setAuthor(e.target.value);
                  setErrorMsg(null);
                }}
              />
            </div>
            <div className="cert-field">
              <label>Đơn vị / Trường lớp</label>
              <input
                type="text"
                placeholder="Ví dụ: TH Nguyễn Hiền"
                value={unit}
                onChange={(e) => {
                  setUnit(e.target.value);
                  setErrorMsg(null);
                }}
              />
            </div>
          </div>

          <div className="preset-prompts-box">
            <span className="preset-label">Gợi ý cảm nghĩ mẫu (nhấn để chọn nhanh):</span>
            <div className="preset-chips">
              {PRESET_REFLECTIONS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="preset-chip"
                  onClick={() => {
                    setMessage(preset);
                    setErrorMsg(null);
                  }}
                >
                  Mẫu {idx + 1}: “{preset.slice(0, 58)}...”
                </button>
              ))}
            </div>
          </div>

          <div className="cert-field">
            <label>Nội dung cảm nghĩ & bài học tâm đắc (*)</label>
            <textarea
              rows={3}
              placeholder="Viết cảm nghĩ trang trọng, lịch sự sau hành trình tham quan..."
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setErrorMsg(null);
              }}
            />
          </div>

          {errorMsg && (
            <div className="moderation-alert-error" role="alert">
              <ShieldAlert size={18} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="moderation-alert-success">
              <CheckCircle2 size={17} />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="guest-submit-row">
            <span className="char-count">{message.length}/500 ký tự</span>
            <button type="submit" className="btn-primary">
              Ghi vào Sổ Vàng Lưu Niệm
            </button>
          </div>
        </form>

        <div className="guest-section-title guest-section-header">
          <span>
            TRANG LƯU BÚT ({entries.length}){loadingServer ? ' · Đang tải...' : ''}
          </span>
          {!isAdmin ? (
            <button
              type="button"
              className="admin-toggle-btn"
              onClick={() => setShowPinBox((v) => !v)}
            >
              <Lock size={14} />
              <span>Quản lý duyệt bài</span>
            </button>
          ) : (
            <span className="admin-unlocked-pill">✓ Chế độ Quản trị viên</span>
          )}
        </div>

        {showPinBox && !isAdmin && (
          <form onSubmit={handleUnlockAdmin} className="admin-pin-bar">
            <input
              type="password"
              placeholder="Nhập mã PIN quản trị..."
              value={adminPin}
              onChange={(e) => setAdminPin(e.target.value)}
            />
            <button type="submit" className="btn-primary">
              Mở khóa duyệt
            </button>
            {pinError && <span className="admin-pin-err">{pinError}</span>}
          </form>
        )}

        <div className="guest-grid-v2">
          {entries.map((item) => (
            <div
              key={item.id}
              className={`guest-card-v2 ${item.status === 'pending' ? 'is-pending' : ''}`}
            >
              <div className="guest-card-top">
                <div className="guest-author-group">
                  <span className="guest-seal">✦</span>
                  <div>
                    <strong className="guest-author-name">{item.author}</strong>
                    {item.unit && <span className="guest-author-unit"> · {item.unit}</span>}
                  </div>
                </div>
                <div className="guest-date-group">
                  {isAdmin && item.status === 'pending' && (
                    <span className="admin-status-pending">Chờ duyệt</span>
                  )}
                  <span className="guest-date-badge">
                    {item.isSample ? 'Lưu bút mẫu' : item.date}
                  </span>
                  {isAdmin && !item.isSample && (
                    <>
                      {item.status === 'pending' ? (
                        <button
                          type="button"
                          className="guest-approve-btn"
                          onClick={() => handleModerate(item.id, 'approve')}
                          title="Duyệt cho hiển thị công khai"
                        >
                          ✓ Duyệt
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="guest-hide-btn"
                          onClick={() => handleModerate(item.id, 'hide')}
                          title="Ẩn bài viết này"
                        >
                          Ẩn
                        </button>
                      )}
                      <button
                        type="button"
                        className="guest-delete-btn"
                        onClick={() => handleDeleteEntry(item.id)}
                        title="Xóa lưu bút này"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <p className="guest-card-message">“{item.message}”</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 5. Controls Help Modal */
export const HelpModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="modal-backdrop" onClick={onClose}>
    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
      <button className="modal-close" onClick={onClose} aria-label="Đóng">
        <X size={20} />
      </button>
      <div className="passport-banner">
        <BookOpen size={26} />
        <div>
          <h3>Hướng Dẫn Tham Quan Góc Nhìn Thứ Nhất</h3>
          <p>Hỗ trợ cả chuột tự do, khóa chuột FPS và chạm trên thiết bị di động</p>
        </div>
      </div>
      <ul className="help-list">
        <li>
          <strong>Di chuyển:</strong> Dùng phím <code>W A S D</code> hoặc các phím mũi tên{' '}
          <code>↑ ↓ ← →</code> (giữ <code>Shift</code> để đi nhanh).
        </li>
        <li>
          <strong>Đi bộ bằng chuột:</strong> Nhấn trực tiếp vào mặt sàn để bước tới vị trí mong
          muốn.
        </li>
        <li>
          <strong>Xoay góc nhìn:</strong> Kéo chuột trên màn hình, hoặc bật chế độ{' '}
          <strong>Khóa chuột FPS</strong> ở thanh công cụ trên cùng.
        </li>
        <li>
          <strong>Xem hiện vật & Nhận chứng nhận:</strong> Khi bạn xem đủ{' '}
          <strong>8 hiện vật 3D</strong> và đọc đủ <strong>8 sự kiện trên tường</strong> (tổng
          16/16), hệ thống sẽ tự động mở <strong>Bộ 10 câu hỏi khảo thí</strong> để cấp{' '}
          <strong>Giấy Chứng Nhận Hoàn Thành</strong> tải về máy.
        </li>
      </ul>
      <div className="exhibit-footer">
        <span />
        <button className="btn-primary" onClick={onClose}>
          Đã hiểu
        </button>
      </div>
    </div>
  </div>
);

/* 6. Optional Courtyard Handbook PDF Modal (Sổ tay NXB Trẻ - 72 trang) */
export const HandbookModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="modal-backdrop" onClick={onClose}>
    <div className="modal-card xl-modal" onClick={(e) => e.stopPropagation()}>
      <button className="modal-close" onClick={onClose} aria-label="Đóng">
        <X size={20} />
      </button>

      <div className="passport-banner">
        <BookOpen size={28} />
        <div>
          <h3>{HANDBOOK_RESOURCE.title}</h3>
          <p>
            {HANDBOOK_RESOURCE.publisher} · {HANDBOOK_RESOURCE.pages} · Tài liệu tham khảo tự chọn
            (không bắt buộc để nhận chứng nhận)
          </p>
        </div>
      </div>

      <p className="handbook-desc">{HANDBOOK_RESOURCE.description}</p>

      <div className="handbook-actions">
        <a
          href={HANDBOOK_RESOURCE.pdfUrl}
          target="_blank"
          rel="noreferrer"
          className="btn-primary link-btn"
        >
          <ExternalLink size={16} /> Mở Sổ Tay Toàn Màn Hình
        </a>
        <a
          href={HANDBOOK_RESOURCE.pdfUrl}
          download="So-Tay-Xay-Dung-Khong-Gian-Van-Hoa-Ho-Chi-Minh.pdf"
          className="btn-secondary link-btn"
        >
          <Download size={16} /> Tải File Sổ Tay (.PDF)
        </a>
      </div>

      <div className="pdf-viewer-frame">
        <iframe
          src={`${HANDBOOK_RESOURCE.pdfUrl}#view=FitH`}
          title={HANDBOOK_RESOURCE.title}
          className="pdf-iframe"
        />
      </div>
    </div>
  </div>
);

/* 7. Optional Courtyard Books Shelf Modal (7 đầu sách về Bác Hồ) */
export const BooksModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="modal-backdrop" onClick={onClose}>
    <div className="modal-card xl-modal" onClick={(e) => e.stopPropagation()}>
      <button className="modal-close" onClick={onClose} aria-label="Đóng">
        <X size={20} />
      </button>

      <div className="books-modal-header">
        <h3>Sách về Bác Hồ</h3>
        <p>
          Đọc trực tuyến những đầu sách giới thiệu về Chủ tịch Hồ Chí Minh · Tài liệu tham khảo tự
          chọn (không bắt buộc để nhận chứng nhận)
        </p>
      </div>

      <div className="books-shelf-grid">
        {BOOKS_ABOUT_BAC_HO.map((book) => (
          <a
            key={book.id}
            href={book.readUrl}
            target="_blank"
            rel="noreferrer"
            className="book-shelf-card"
            title={book.description}
          >
            <div
              className="book-cover-art"
              style={{
                background: `linear-gradient(155deg, ${book.coverBg} 0%, #ffffff 100%)`,
                borderColor: book.coverAccent,
              }}
            >
              <div className="book-cover-spine" style={{ backgroundColor: book.coverAccent }} />
              <div className="book-cover-inner">
                <span className="book-cover-badge" style={{ color: book.coverAccent }}>
                  ★ HỒ CHÍ MINH
                </span>
                <strong className="book-cover-title" style={{ color: '#241812' }}>
                  {book.title}
                </strong>
                <span className="book-cover-author">{book.author}</span>
                <span className="book-cover-pub" style={{ backgroundColor: book.coverAccent }}>
                  {book.publisher}
                </span>
              </div>
            </div>

            <div className="book-card-info">
              <strong className="book-card-name">{book.title}</strong>
              <span className="book-card-pages">{book.pages}</span>
              <span className="book-card-link">
                {book.sourceLabel} <ExternalLink size={12} />
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  </div>
);
