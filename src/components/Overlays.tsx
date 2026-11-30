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
  Sparkles,
  X,
} from 'lucide-react';
import {
  EXHIBITS,
  HERITAGE_SITES_23,
  QUIZ_QUESTIONS,
  type ExhibitItem,
} from '../data/museumData';
import { renderCertificateDataUrl } from '../utils/certificateGenerator';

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
    const url = renderCertificateDataUrl({
      fullName: fullName.trim() || 'Khách Tham Quan',
      dob: dob.trim() || '19.05.2000',
      organization: organization.trim(),
      issueDate: new Date(),
      issueNumber,
    });
    setCertDataUrl(url);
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

  const handleDownloadCertificate = () => {
    if (!certDataUrl) return;
    const safeName = (fullName.trim() || 'Khach-Tham-Quan')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9-_]+/g, '-');
    const a = document.createElement('a');
    a.href = certDataUrl;
    a.download = `Giay-Chung-Nhan-HCM3D-${safeName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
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
                    placeholder="Ví dụ: Võ Hoàng Linh Thi"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="cert-field">
                  <label>Ngày tháng năm sinh (*)</label>
                  <input
                    type="text"
                    placeholder="Ví dụ: 19/05/2008"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                  />
                </div>
                <div className="cert-field">
                  <label>Đơn vị / Trường lớp (Tùy chọn)</label>
                  <input
                    type="text"
                    placeholder="Ví dụ: Trường THCS Bình Trưng"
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
  message: string;
  date: string;
}

const DEFAULT_ENTRIES: GuestEntry[] = [
  {
    id: '1',
    author: 'Minh Anh · TP. Hồ Chí Minh',
    message:
      'Không gian 3D rất trang nghiêm và dễ di chuyển, ấn tượng nhất là gian Nhà sàn và Bàn đá Pác Bó.',
    date: 'Hôm nay',
  },
  {
    id: '2',
    author: 'Thầy Hoàng Nam · Trường THCS',
    message:
      'Cách bố trí trục thời gian mở giúp học sinh hình dung liền mạch hành trình 79 mùa xuân của Bác.',
    date: 'Hôm nay',
  },
];

export const GuestbookModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [entries, setEntries] = useState<GuestEntry[]>(() => {
    try {
      const saved = localStorage.getItem('hcm3d_guestbook');
      return saved ? JSON.parse(saved) : DEFAULT_ENTRIES;
    } catch {
      return DEFAULT_ENTRIES;
    }
  });
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const next: GuestEntry[] = [
      {
        id: String(Date.now()),
        author: author.trim() || 'Khách tham quan',
        message: message.trim(),
        date: new Date().toLocaleDateString('vi-VN'),
      },
      ...entries,
    ];
    setEntries(next);
    try {
      localStorage.setItem('hcm3d_guestbook', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setAuthor('');
    setMessage('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Đóng">
          <X size={20} />
        </button>

        <div className="passport-banner">
          <MessageSquarePlus size={26} />
          <div>
            <h3>Sổ Lưu Bút & Cảm Nghĩ</h3>
            <p>Ghi lại cảm xúc của bạn sau hành trình tham quan Không gian Văn hóa Hồ Chí Minh</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="guest-form">
          <input
            type="text"
            placeholder="Tên hoặc đơn vị của bạn..."
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
          <textarea
            rows={3}
            placeholder="Chia sẻ cảm nghĩ hoặc bài học tâm đắc nhất..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            Gửi lưu bút
          </button>
        </form>

        <div className="guest-list">
          {entries.map((item) => (
            <div key={item.id} className="guest-item">
              <div className="guest-meta">
                <strong>{item.author}</strong>
                <span>{item.date}</span>
              </div>
              <p>{item.message}</p>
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
