import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageSquarePlus,
  Quote,
  X,
} from 'lucide-react';
import {
  EXHIBITS,
  HERITAGE_SITES_23,
  QUIZ_QUESTIONS,
  type ExhibitItem,
} from '../data/museumData';

/* 1. Exhibit Detail Modal */
interface ExhibitModalProps {
  exhibit: ExhibitItem;
  onClose: () => void;
}

export const ExhibitModal: React.FC<ExhibitModalProps> = ({ exhibit, onClose }) => {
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
            <CheckCircle2 size={16} /> Đã ghi nhận vào Hộ chiếu Di sản
          </span>
          <button className="btn-primary" onClick={onClose}>
            Tiếp tục tham quan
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

/* 3. Quiz & Heritage Passport Modal */
interface QuizModalProps {
  discoveredIds: Set<string>;
  onClose: () => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({ discoveredIds, onClose }) => {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const score = QUIZ_QUESTIONS.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="passport-banner">
          <Award size={28} />
          <div>
            <h3>Hộ Chiếu Di Sản & Trắc Nghiệm</h3>
            <p>
              Đã khám phá <strong>{discoveredIds.size}</strong> / {EXHIBITS.length} hiện vật trong
              không gian 3D · Điểm trắc nghiệm: <strong>{score}</strong>/{QUIZ_QUESTIONS.length}
            </p>
          </div>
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
    message: 'Không gian 3D rất trang nghiêm và dễ di chuyển, ấn tượng nhất là gian Nhà sàn và Bàn đá Pác Bó.',
    date: 'Hôm nay',
  },
  {
    id: '2',
    author: 'Thầy Hoàng Nam · Trường THCS',
    message: 'Cách bố trí trục thời gian mở giúp học sinh hình dung liền mạch hành trình 79 mùa xuân của Bác.',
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
        <button className="modal-close" onClick={onClose}>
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
      <button className="modal-close" onClick={onClose}>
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
          <strong>Di chuyển:</strong> Dùng phím <code>W A S D</code> hoặc các phím mũi tên <code>↑ ↓ ← →</code> (giữ <code>Shift</code> để đi nhanh).
        </li>
        <li>
          <strong>Đi bộ bằng chuột:</strong> Nhấn trực tiếp vào mặt sàn để bước tới vị trí mong muốn.
        </li>
        <li>
          <strong>Xoay góc nhìn:</strong> Kéo chuột trên màn hình, hoặc bật chế độ <strong>Khóa chuột FPS</strong> ở thanh công cụ trên cùng.
        </li>
        <li>
          <strong>Xem hiện vật:</strong> Nhấn trực tiếp vào tủ kính / bảng tư liệu, hoặc hướng tâm ngắm vào hiện vật và nhấn <code>E</code>.
        </li>
        <li>
          <strong>Hành trình dẫn đường:</strong> Dùng thanh lộ trình bên dưới hoặc Sơ đồ 2D ở góc trái để di chuyển nhanh giữa các phân khu.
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
