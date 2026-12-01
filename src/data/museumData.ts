export interface ZoneInfo {
  id: string;
  name: string;
  shortName: string;
  era: string;
  description: string;
  spawn: [number, number, number];
  lookAt: [number, number, number];
  color: string;
}

export type ArtifactKind =
  | 'lotus_drum'
  | 'ship'
  | 'stone_desk'
  | 'prison_diary'
  | 'stilt_house'
  | 'sandals'
  | 'typewriter'
  | 'declaration'
  | 'panel';

export interface ExhibitItem {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  zoneId: string;
  type: 'pedestal' | 'wall' | 'stele';
  artifactKind: ArtifactKind;
  position: [number, number, number];
  rotationY: number;
  summary: string;
  details: string[];
  quote?: string;
  locationRef: string;
  accentColor: string;
  imageUrl: string;
  imageCaption: string;
}

export interface HeritageSite {
  id: number;
  name: string;
  region: 'Bắc' | 'Trung' | 'Nam';
  highlight: string;
  url: string;
  imageUrl?: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BookItem {
  id: string;
  title: string;
  pages: string;
  author: string;
  publisher: string;
  readUrl: string;
  sourceLabel: string;
  coverBg: string;
  coverAccent: string;
  description: string;
}

export const HANDBOOK_RESOURCE = {
  title: 'Sổ Tay Xây Dựng Không Gian Văn Hóa Hồ Chí Minh',
  publisher: 'Nhà xuất bản Trẻ',
  pages: '72 trang (PDF)',
  pdfUrl: '/docs/so-tay-khong-gian-van-hoa-hcm.pdf',
  description:
    'Tài liệu hướng dẫn chính thức gồm định hướng xây dựng, các hoạt động, phông trang trí, 30 câu nói nổi tiếng của Bác Hồ, bản đồ 30 năm tìm đường cứu nước và danh mục sách về Bác.',
};

export const BOOKS_ABOUT_BAC_HO: BookItem[] = [
  {
    id: 'book-1',
    title: 'Chuyện kể về Bác Hồ qua các tài liệu và hiện vật',
    pages: '352 trang',
    author: 'Khu Di tích Phủ Chủ tịch',
    publisher: 'NXB Chính trị Quốc gia Sự thật',
    readUrl:
      'https://stbook.vn/sach-viet-ve-chu-tich-ho-chi-minh?code=chuyen-ke-ve-bac-ho-qua-cac-tai-lieu-va-hien-vat&id=303',
    sourceLabel: 'Đọc trên STBook',
    coverBg: '#9ED8DB',
    coverAccent: '#1D5E63',
    description:
      '29 câu chuyện xúc động gắn với các kỷ vật giản dị của Bác tại Phủ Chủ tịch như đôi dép cao su, máy chữ, chiếc chuông cầu thang nhà sàn.',
  },
  {
    id: 'book-2',
    title: 'Chuyện kể về thời niên thiếu của Bác Hồ',
    pages: '252 trang',
    author: 'Bùi Ngọc Tam',
    publisher: 'NXB Chính trị Quốc gia Sự thật',
    readUrl: 'https://stbook.vn/store_detail/chuyen-ke-ve-thoi-nien-thieu-cua-bac-ho/214',
    sourceLabel: 'Đọc trên STBook',
    coverBg: '#D8F0D2',
    coverAccent: '#9E1F1A',
    description:
      'Những câu chuyện chân thực về tuổi thơ cậu bé Nguyễn Sinh Cung tại Làng Sen, Hoàng Trù và quãng thời gian niên thiếu ở Huế.',
  },
  {
    id: 'book-3',
    title: 'Đường Bác Hồ đi cứu nước',
    pages: '680 trang',
    author: 'GS. Trình Quang Phú',
    publisher: 'NXB Chính trị Quốc gia Sự thật',
    readUrl: 'https://stbook.vn/store_detail/duong-bac-ho-di-cuu-nuoc/305',
    sourceLabel: 'Đọc trên STBook',
    coverBg: '#8A4424',
    coverAccent: '#E6A85C',
    description:
      'Tái hiện hành trình 30 năm bôn ba qua các đại dương từ Bến Nhà Rồng (1911) đến ngày trở về Tổ quốc lãnh đạo Cách mạng Tháng Tám.',
  },
  {
    id: 'book-4',
    title: 'Bác Hồ ở Tân Trào',
    pages: '256 trang',
    author: 'Ngô Quân Lập (tuyển chọn)',
    publisher: 'NXB Chính trị Quốc gia Sự thật',
    readUrl: 'https://stbook.vn/sach-viet-ve-chu-tich-ho-chi-minh',
    sourceLabel: 'Đọc trên STBook',
    coverBg: '#B7E4D8',
    coverAccent: '#256B45',
    description:
      'Tập hợp hồi ký của các đồng chí lãnh đạo và đồng bào chiến khu Việt Bắc về những ngày Bác chỉ đạo Tổng khởi nghĩa tại Tân Trào 1945.',
  },
  {
    id: 'book-5',
    title: 'Chuyện thường ngày của Bác Hồ',
    pages: '188 trang',
    author: 'Hồng Khanh',
    publisher: 'NXB Chính trị Quốc gia Sự thật',
    readUrl:
      'https://stbook.vn/sach-viet-ve-chu-tich-ho-chi-minh?code=chuyen-thuong-ngay-cua-bac-ho-tai-ban-co-sua-chua-bo-sung-&id=1172',
    sourceLabel: 'Đọc trên STBook',
    coverBg: '#E6DC8F',
    coverAccent: '#8C1D18',
    description:
      'Khắc họa phong cách, nếp sống bình dị, cần kiệm và tình cảm sâu nặng của Bác qua lời kể của các chiến sĩ cận vệ.',
  },
  {
    id: 'book-6',
    title: 'Truyện kể về Bác Hồ — Những chặng đường trường kỳ kháng chiến',
    pages: '118 trang',
    author: 'Vũ Kỳ',
    publisher: 'NXB Chính trị Quốc gia Sự thật',
    readUrl:
      'https://stbook.vn/by_publisher?product_id=677&publisher=Nh%C3%A0%20xu%E1%BA%A5t%20b%E1%BA%A3n%20Ch%C3%ADnh%20tr%E1%BB%8B%20qu%E1%BB%91c%20gia%20S%E1%BB%B1%20th%E1%BA%ADt',
    sourceLabel: 'Đọc trên STBook',
    coverBg: '#F1D4B4',
    coverAccent: '#B5221B',
    description:
      'Những câu chuyện cảm động do người thư ký riêng của Bác ghi lại trong suốt những năm tháng kháng chiến gian khổ mà hào hùng.',
  },
  {
    id: 'book-7',
    title: 'Hồ Chí Minh Người đi thức tỉnh tâm hồn',
    pages: '402 trang',
    author: 'Đặng Quốc Bảo · Phạm Minh Giản',
    publisher: 'NXB Thông tin & Truyền thông',
    readUrl: 'https://ebook365.vn/ho-chi-minh-nguoi-di-thuc-tinh-tam-hon-r512.html',
    sourceLabel: 'Đọc trên Ebook365',
    coverBg: '#EFEAE0',
    coverAccent: '#9A241E',
    description:
      'Chuyên khảo sâu sắc về tư tưởng, triết lý giáo dục và hành trình Tất Thành – Ái Quốc – Chí Minh nhằm thức tỉnh khát vọng dựng xây đất nước.',
  },
];

export const ZONES: ZoneInfo[] = [
  {
    id: 'courtyard',
    name: 'Sân Vườn Sen & Khởi Nguyên',
    shortName: 'Sân Sen',
    era: 'Khởi đầu',
    description:
      'Không gian mở đón ánh sáng tự nhiên với hồ sen, hàng tre trúc và Đài Trống Đồng – nơi khởi đầu hành trình tìm hiểu tư tưởng, đạo đức, phong cách Hồ Chí Minh.',
    spawn: [0, 1.7, 24],
    lookAt: [0, 1.7, 14],
    color: '#2B5B4E',
  },
  {
    id: 'bay1',
    name: 'Gian I · Cội Nguồn Làng Sen',
    shortName: 'Cội Nguồn',
    era: '1890 – 1911',
    description:
      'Từ mái nhà tranh Làng Sen (Kim Liên, Nam Đàn, Nghệ An) đến bước chân quả cảm tại Bến Nhà Rồng ngày 5/6/1911.',
    spawn: [-5, 1.7, 6],
    lookAt: [-11, 1.8, 6],
    color: '#9E5B24',
  },
  {
    id: 'bay2',
    name: 'Gian II · Ba Mươi Năm Tìm Đường',
    shortName: 'Tìm Đường',
    era: '1911 – 1941',
    description:
      'Hành trình qua các đại dương, sáng lập báo Le Paria, tác phẩm Đường Kách Mệnh và ngày trở về Tổ quốc tại Pác Bó.',
    spawn: [5, 1.7, 6],
    lookAt: [11, 1.8, 6],
    color: '#8C1D18',
  },
  {
    id: 'bay3',
    name: 'Gian III · Mùa Thu Độc Lập',
    shortName: 'Độc Lập',
    era: '1941 – 1945',
    description:
      'Tập thơ Nhật ký trong tù, ngọn lửa Tân Trào, căn nhà 48 Hàng Ngang và giây phút thiêng liêng 2/9/1945 tại Ba Đình.',
    spawn: [-5, 1.7, -8],
    lookAt: [-11, 1.8, -8],
    color: '#B58428',
  },
  {
    id: 'bay4',
    name: 'Gian IV · Kháng Chiến & Kiến Quốc',
    shortName: 'Kiến Quốc',
    era: '1946 – 1969',
    description:
      'Những năm tháng ở chiến khu Việt Bắc, nếp sống giản dị tại Nhà sàn Phủ Chủ tịch và bản Di chúc bất hủ.',
    spawn: [5, 1.7, -8],
    lookAt: [11, 1.8, -8],
    color: '#4F5D2F',
  },
  {
    id: 'sanctuary',
    name: 'Điện Ánh Sáng · Di Sản & Hiện Vật',
    shortName: 'Điện Ánh Sáng',
    era: 'Di sản mãi mãi',
    description:
      'Không gian bát giác trang nghiêm lưu giữ những hiện vật 3D biểu tượng và bản đồ 23 di tích Quốc gia về Chủ tịch Hồ Chí Minh.',
    spawn: [0, 1.7, -19],
    lookAt: [0, 1.8, -26],
    color: '#7A1C1C',
  },
];

export const EXHIBITS: ExhibitItem[] = [
  {
    id: 'trong-dong-sen',
    title: 'Đài Trống Đồng & Hoa Sen Ánh Sáng',
    subtitle: 'Biểu tượng Không gian Văn hóa Hồ Chí Minh',
    year: 'Khởi Nguyên',
    zoneId: 'courtyard',
    type: 'pedestal',
    artifactKind: 'lotus_drum',
    position: [0, 0, 16.5],
    rotationY: 0,
    summary:
      'Sự kết hợp giữa hoa văn Trống Đồng Đông Sơn ngàn năm văn hiến và đóa sen thanh cao tượng trưng cho cốt cách Hồ Chí Minh.',
    details: [
      'Không gian văn hóa Hồ Chí Minh là nơi tôn vinh giá trị tư tưởng, đạo đức, phong cách của Người gắn liền với bản sắc văn hóa dân tộc Việt Nam.',
      'Từ sân sen mở này, du khách bước vào trục hành lang dòng thời gian để chiêm nghiệm 79 mùa xuân của Người.',
    ],
    quote: '“Văn hóa soi đường cho quốc dân đi.”',
    locationRef: 'Sân Vườn Sen · Cổng Khởi Nguyên',
    accentColor: '#C89B3C',
    imageUrl: '/images/exhibits/trong-dong-sen.jpg',
    imageCaption: 'Trống đồng Đông Sơn – Bảo vật văn hóa ngàn năm của dân tộc Việt Nam.',
  },
  {
    id: 'lang-sen-kim-lien',
    title: 'Mái Tranh Làng Sen – Quê Nội Kim Liên',
    subtitle: 'Nơi hun đúc tâm hồn yêu nước thuở thiếu thời',
    year: '1890 – 1901',
    zoneId: 'bay1',
    type: 'wall',
    artifactKind: 'panel',
    position: [-14.2, 2.2, 8.8],
    rotationY: Math.PI / 2,
    summary:
      'Ngôi nhà tranh năm gian tại Làng Sen, xã Kim Liên, huyện Nam Đàn, tỉnh Nghệ An – nơi cậu bé Nguyễn Sinh Cung lớn lên trong gia đình nhà nho yêu nước.',
    details: [
      'Chủ tịch Hồ Chí Minh sinh ngày 19/5/1890 tại quê ngoại Hoàng Trù và gắn bó tuổi thơ tại quê nội Làng Sen.',
      'Chính từ tình cảm gia đình, truyền thống hiếu học và nỗi đau mất nước chứng kiến tận mắt đã hun đúc ý chí cứu nước của Người.',
    ],
    quote: '“Quê hương nghĩa trọng tình cao / Năm mươi năm ấy biết bao nhiêu tình.”',
    locationRef: 'Khu di tích Làng Sen Kim Liên, Nghệ An',
    accentColor: '#9E5B24',
    imageUrl: '/images/exhibits/lang-sen-kim-lien.jpg',
    imageCaption: 'Khu di tích Làng Sen Kim Liên (Nam Đàn, Nghệ An) – Quê hương Chủ tịch Hồ Chí Minh.',
  },
  {
    id: 'tau-amiral-latouche',
    title: 'Con Tàu Amiral Latouche-Tréville',
    subtitle: 'Bến Nhà Rồng – Khởi đầu hành trình vạn dặm',
    year: '05/06/1911',
    zoneId: 'bay1',
    type: 'pedestal',
    artifactKind: 'ship',
    position: [-10.5, 0, 6],
    rotationY: 0.45,
    summary:
      'Ngày 5/6/1911, từ Bến cảng Nhà Rồng (Sài Gòn), người thanh niên Nguyễn Tất Thành với tên gọi Văn Ba đã lên tàu Amiral Latouche-Tréville ra đi tìm đường cứu nước.',
    details: [
      'Làm phụ bếp trên con tàu viễn dương, Người đã đi qua nhiều châu lục, tận mắt chứng kiến cuộc sống lầm than của nhân dân lao động thuộc địa và tìm thấy con đường giải phóng dân tộc.',
      'Bến Nhà Rồng ngày nay là Bảo tàng Hồ Chí Minh – Chi nhánh TP. Hồ Chí Minh, điểm tựa thiêng liêng của Không gian Văn hóa Hồ Chí Minh tại thành phố mang tên Bác.',
    ],
    quote: '“Tôi muốn đi ra ngoài, xem nước Pháp và các nước khác. Sau khi xem xét họ làm như thế nào, tôi sẽ trở về giúp đồng bào chúng ta.”',
    locationRef: 'Khu di tích Bến Nhà Rồng, TP. Hồ Chí Minh',
    accentColor: '#1E5B70',
    imageUrl: '/images/exhibits/tau-amiral-latouche.jpg',
    imageCaption: 'Bến Nhà Rồng (TP. Hồ Chí Minh) – Nơi Nguyễn Tất Thành ra đi tìm đường cứu nước ngày 5/6/1911.',
  },
  {
    id: 'nguyen-sinh-sac',
    title: 'Di Tích Cụ Phó Bảng Nguyễn Sinh Sắc',
    subtitle: 'Tấm gương thanh bạch và nhân cách người cha',
    year: '1862 – 1929',
    zoneId: 'bay1',
    type: 'wall',
    artifactKind: 'panel',
    position: [-14.2, 2.2, 3.2],
    rotationY: Math.PI / 2,
    summary:
      'Thân sinh của Chủ tịch Hồ Chí Minh – vị quan thanh liêm từng dạy con: “Quan trường thị nô lệ trung chi nô lệ” và chọn cuộc đời bình dị bốc thuốc cứu người tại Cao Lãnh.',
    details: [
      'Tư tưởng trọng dân, ghét thói quan liêu và lòng yêu thương người nghèo của cụ Phó bảng đã ảnh hưởng sâu sắc tới nhân cách Hồ Chí Minh.',
    ],
    locationRef: 'Khu di tích Nguyễn Sinh Sắc, Đồng Tháp',
    accentColor: '#9E5B24',
    imageUrl: '/images/exhibits/nguyen-sinh-sac.jpg',
    imageCaption: 'Chân dung cụ Phó bảng Nguyễn Sinh Sắc (1862 – 1929), thân sinh Chủ tịch Hồ Chí Minh.',
  },
  {
    id: 'ban-da-pac-bo',
    title: 'Bàn Đá Chông Chênh – Hang Pác Bó',
    subtitle: 'Suối Lê-nin, Núi Các Mác – Ngày trở về Tổ quốc',
    year: '28/01/1941',
    zoneId: 'bay2',
    type: 'pedestal',
    artifactKind: 'stone_desk',
    position: [10.5, 0, 6],
    rotationY: -0.4,
    summary:
      'Sau 30 năm bôn ba hải ngoại, ngày 28/1/1941, Nguyễn Ái Quốc vượt mốc 108 biên giới trở về Pác Bó (Cao Bằng), trực tiếp lãnh đạo cách mạng Việt Nam.',
    details: [
      'Bên dòng suối trong xanh được Người đặt tên là Suối Lê-nin và ngọn núi Các Mác, Người làm việc bên chiếc bàn đá chông chênh dịch sử Đảng, soạn thảo tài liệu huấn luyện cán bộ.',
      'Chính tại đây, Hội nghị Trung ương 8 (5/1941) đã quyết định thành lập Mặt trận Việt Minh.',
    ],
    quote: '“Sáng ra bờ suối, tối vào hang / Cháo bẹ rau măng vẫn sẵn sàng / Bàn đá chông chênh dịch sử Đảng / Cuộc đời cách mạng thật là sang.”',
    locationRef: 'Khu di tích Pác Bó, Cao Bằng',
    accentColor: '#2B5B4E',
    imageUrl: '/images/exhibits/ban-da-pac-bo.jpg',
    imageCaption: 'Suối Lê-nin và Khu di tích lịch sử Pác Bó (Hà Quảng, Cao Bằng).',
  },
  {
    id: 'duong-kach-menh',
    title: 'Báo Le Paria & Tác Phẩm Đường Kách Mệnh',
    subtitle: 'Ngọn đuốc lý luận soi đường cách mạng',
    year: '1922 – 1927',
    zoneId: 'bay2',
    type: 'wall',
    artifactKind: 'panel',
    position: [14.2, 2.2, 8.8],
    rotationY: -Math.PI / 2,
    summary:
      'Từ những trang báo Người Cùng Khổ (Le Paria) tại Paris đến cuốn sách Đường Kách Mệnh (1927) – cẩm nang truyền bá chủ nghĩa Mác – Lênin vào Việt Nam.',
    details: [
      'Nguyễn Ái Quốc là người đầu tiên dùng báo chí cách mạng làm vũ khí đấu tranh cho quyền tự do của các dân tộc thuộc địa.',
      'Đường Kách Mệnh đặt nền móng tư tưởng, đạo đức người cách mạng với chữ “Cần, Kiệm, Liêm, Chính”.',
    ],
    locationRef: 'Paris (Pháp) & Quảng Châu (Trung Quốc)',
    accentColor: '#8C1D18',
    imageUrl: '/images/exhibits/duong-kach-menh.jpg',
    imageCaption: 'Tờ báo Le Paria (Người Cùng Khổ) do Nguyễn Ái Quốc đồng sáng lập tại Paris năm 1922.',
  },
  {
    id: 'hoi-nghi-thanh-lap-dang',
    title: 'Thành Lập Đảng Cộng Sản Việt Nam',
    subtitle: 'Bước ngoặt vĩ đại của lịch sử dân tộc',
    year: '03/02/1930',
    zoneId: 'bay2',
    type: 'wall',
    artifactKind: 'panel',
    position: [14.2, 2.2, 3.2],
    rotationY: -Math.PI / 2,
    summary:
      'Mùa xuân năm 1930, tại Cửu Long (Hương Cảng), Nguyễn Ái Quốc chủ trì Hội nghị hợp nhất các tổ chức cộng sản, thông qua Chính cương vắn tắt và Sách lược vắn tắt.',
    details: [
      'Sự ra đời của Đảng Cộng sản Việt Nam đã chấm dứt cuộc khủng hoảng về đường lối cứu nước kéo dài nhiều thập kỷ đầu thế kỷ XX.',
    ],
    locationRef: 'Hương Cảng (Hồng Kông)',
    accentColor: '#8C1D18',
    imageUrl: '/images/exhibits/hoi-nghi-thanh-lap-dang.jpg',
    imageCaption: 'Nguyễn Ái Quốc phát biểu tại Đại hội Tours (Pháp, 12/1920) – bước ngoặt đến với chủ nghĩa Mác – Lênin.',
  },
  {
    id: 'nhat-ky-trong-tu',
    title: 'Tập Thơ Nhật Ký Trong Tù',
    subtitle: '133 bài thơ chữ Hán viết trong lao tù Tưởng Giới Thạch',
    year: '1942 – 1943',
    zoneId: 'bay3',
    type: 'pedestal',
    artifactKind: 'prison_diary',
    position: [-10.5, 0, -8],
    rotationY: 0.35,
    summary:
      'Bị giam cầm qua hơn 30 nhà lao ở Quảng Tây suốt 13 tháng, Hồ Chí Minh đã viết 133 bài thơ bằng chữ Hán trong cuốn sổ tay nhỏ mang tên Ngục trung nhật ký.',
    details: [
      'Tập thơ là bức chân dung tinh thần lấp lánh chất thép và chất tình: tinh thần lạc quan, ý chí kiên cường và tình yêu thiên nhiên, thương người sâu sắc.',
      'Nhật ký trong tù đã được công nhận là Bảo vật Quốc gia Việt Nam.',
    ],
    quote: '“Thân thể ở trong lao / Tinh thần ở ngoài lao / Muốn nên sự nghiệp lớn / Tinh thần càng phải cao.”',
    locationRef: 'Bảo tàng Lịch sử Quốc gia / Quảng Tây',
    accentColor: '#B58428',
    imageUrl: '/images/exhibits/nhat-ky-trong-tu.jpg',
    imageCaption: 'Bút tích chữ Hán của Chủ tịch Hồ Chí Minh trong tập thơ Ngục trung nhật ký (Nhật ký trong tù).',
  },
  {
    id: 'nha-48-hang-ngang',
    title: 'Nhà 48 Hàng Ngang & Tuyên Ngôn Độc Lập',
    subtitle: 'Khai sinh nước Việt Nam Dân chủ Cộng hòa',
    year: '02/09/1945',
    zoneId: 'bay3',
    type: 'wall',
    artifactKind: 'panel',
    position: [-14.2, 2.2, -5.2],
    rotationY: Math.PI / 2,
    summary:
      'Tại căn gác nhỏ số 48 Hàng Ngang (Hà Nội), Chủ tịch Hồ Chí Minh đã soạn thảo bản Tuyên ngôn Độc lập lịch sử để đọc trước quốc dân tại Quảng trường Ba Đình chiều 2/9/1945.',
    details: [
      'Lời khẳng định đanh thép về quyền bình đẳng, quyền sống, quyền tự do và mưu cầu hạnh phúc của dân tộc Việt Nam vang vọng non sông.',
    ],
    quote: '“Nước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do độc lập.”',
    locationRef: 'Di tích 48 Hàng Ngang & Quảng trường Ba Đình, Hà Nội',
    accentColor: '#B58428',
    imageUrl: '/images/exhibits/nha-48-hang-ngang.jpg',
    imageCaption: 'Di tích lịch sử Nhà số 48 Hàng Ngang (Hoàn Kiếm, Hà Nội) – Nơi Bác viết Tuyên ngôn Độc lập.',
  },
  {
    id: 'tan-trao-tuyen-quang',
    title: 'Thủ Đô Khu Giải Phóng Tân Trào',
    subtitle: 'Lán Nà Nưa & Cây Đa Tân Trào',
    year: '08/1945',
    zoneId: 'bay3',
    type: 'wall',
    artifactKind: 'panel',
    position: [-14.2, 2.2, -10.8],
    rotationY: Math.PI / 2,
    summary:
      'Tại lán Nà Nưa (Tân Trào, Tuyên Quang), dù đang ốm nặng, Người vẫn kiên quyết chỉ đạo Tổng khởi nghĩa Cách mạng Tháng Tám thành công.',
    details: [
      '“Lúc này thời cơ thuận lợi đã tới, dù hy sinh tới đâu, dù phải đốt cháy cả dãy Trường Sơn cũng phải kiên quyết giành cho được độc lập.”',
    ],
    locationRef: 'Khu di tích Tân Trào – Tuyên Quang',
    accentColor: '#B58428',
    imageUrl: '/images/exhibits/tan-trao-tuyen-quang.jpg',
    imageCaption: 'Khu di tích Quốc gia đặc biệt Tân Trào (Tuyên Quang) – Thủ đô Khu giải phóng.',
  },
  {
    id: 'nha-san-bac-ho',
    title: 'Nhà Sàn Bác Hồ Tại Phủ Chủ Tịch',
    subtitle: 'Biểu tượng của lối sống giản dị, thanh cao',
    year: '1958 – 1969',
    zoneId: 'bay4',
    type: 'pedestal',
    artifactKind: 'stilt_house',
    position: [10.5, 0, -8],
    rotationY: -0.35,
    summary:
      'Ngôi nhà sàn bằng gỗ đơn sơ nằm bên ao cá và vườn cây xanh mát trong Khu di tích Phủ Chủ tịch – nơi Bác Hồ sống và làm việc 11 năm cuối đời.',
    details: [
      'Tầng dưới là nơi họp Bộ Chính trị và tiếp khách thân mật; tầng trên chỉ có hai phòng nhỏ: phòng ngủ và phòng làm việc với chiếc giường đơn, giá sách và chiếc đồng hồ.',
      'Từ ngôi nhà sàn nhỏ bé này, Người đã lãnh đạo nhân dân cả nước vừa xây dựng miền Bắc, vừa đấu tranh giải phóng miền Nam.',
    ],
    quote: '“Tôi chỉ có một sự ham muốn, ham muốn tột bậc, là làm sao cho nước ta được hoàn toàn độc lập, dân ta được hoàn toàn tự do...”',
    locationRef: 'Khu di tích Hồ Chí Minh tại Phủ Chủ tịch, Hà Nội',
    accentColor: '#4F5D2F',
    imageUrl: '/images/exhibits/nha-san-bac-ho.jpg',
    imageCaption: 'Nhà sàn Bác Hồ bên ao cá trong Khu di tích Phủ Chủ tịch (Hà Nội).',
  },
  {
    id: 'atk-dinh-hoa-k9',
    title: 'Chiến Khu ATK Định Hóa & Khu Di Tích K9',
    subtitle: 'An toàn khu kháng chiến chống thực dân, đế quốc',
    year: '1947 – 1969',
    zoneId: 'bay4',
    type: 'wall',
    artifactKind: 'panel',
    position: [14.2, 2.2, -5.2],
    rotationY: -Math.PI / 2,
    summary:
      'ATK Định Hóa (Thái Nguyên) là đại bản doanh của cuộc kháng chiến 9 năm; còn Đá Chông (K9, Ba Vì) là nơi Trung ương chọn làm căn cứ bí mật từ năm 1957.',
    details: [
      'Những mái lán giữa rừng Việt Bắc chứng kiến biết bao quyết sách lịch sử làm nên chiến thắng Điện Biên Phủ 1954 và đại thắng mùa Xuân 1975.',
    ],
    locationRef: 'ATK Định Hóa (Thái Nguyên) & Đá Chông K9 (Hà Nội)',
    accentColor: '#4F5D2F',
    imageUrl: '/images/exhibits/atk-dinh-hoa-k9.jpg',
    imageCaption: 'Khu di tích lịch sử Quốc gia đặc biệt ATK Định Hóa (Thái Nguyên).',
  },
  {
    id: 'di-chuc-thieng-lieng',
    title: 'Bản Di Chúc Thiêng Liêng',
    subtitle: 'Tài sản tinh thần vô giá để lại cho muôn đời sau',
    year: '1965 – 1969',
    zoneId: 'bay4',
    type: 'wall',
    artifactKind: 'panel',
    position: [14.2, 2.2, -10.8],
    rotationY: -Math.PI / 2,
    summary:
      'Được Bác khởi thảo từ tháng 5/1965 và hoàn thiện đến tháng 5/1969, Di chúc kết tinh trọn vẹn tình yêu thương bao la dành cho nhân dân và niềm tin tất thắng.',
    details: [
      'Trong Di chúc, Người căn dặn giữ gìn sự đoàn kết trong Đảng như giữ gìn con ngươi của mắt mình, chăm lo thế hệ trẻ và bồi dưỡng đời sống nhân dân.',
    ],
    quote: '“Điều mong muốn cuối cùng của tôi là: Toàn Đảng, toàn dân ta đoàn kết phấn đấu, xây dựng một nước Việt Nam hòa bình, thống nhất, độc lập, dân chủ và giàu mạnh.”',
    locationRef: 'Bảo tàng Hồ Chí Minh, Hà Nội',
    accentColor: '#4F5D2F',
    imageUrl: '/images/exhibits/di-chuc-thieng-lieng.jpg',
    imageCaption: 'Chân dung và chữ ký của Chủ tịch Hồ Chí Minh – Người để lại bản Di chúc lịch sử.',
  },
  {
    id: 'doi-dep-cao-su',
    title: 'Đôi Dép Cao Su Bác Hồ',
    subtitle: 'Kỷ vật huyền thoại của đức tính Cần – Kiệm',
    year: '1947 – 1969',
    zoneId: 'sanctuary',
    type: 'pedestal',
    artifactKind: 'sandals',
    position: [-4.5, 0, -25.5],
    rotationY: 0.4,
    summary:
      'Làm từ lốp ô tô quân sự Pháp thu được năm 1947 tại Việt Bắc, đôi dép cao su giản dị đã theo chân Bác suốt 22 năm qua khắp chiến trường và công trường.',
    details: [
      'Khi quai dép bị tuột, Bác không thay đôi mới mà tự đóng đinh sửa lại để dùng tiếp, trở thành biểu tượng bất tử về phong cách sống khiêm nhường.',
    ],
    locationRef: 'Điện Ánh Sáng · Hiện vật 3D',
    accentColor: '#8C1D18',
    imageUrl: '/images/exhibits/doi-dep-cao-su.jpg',
    imageCaption: 'Hiện vật Đôi dép cao su gắn bó với Chủ tịch Hồ Chí Minh từ năm 1947.',
  },
  {
    id: 'may-chu-hermes',
    title: 'Chiếc Máy Chữ Cũ Của Người',
    subtitle: 'Người bạn đồng hành bên những văn kiện lịch sử',
    year: '1945 – 1969',
    zoneId: 'sanctuary',
    type: 'pedestal',
    artifactKind: 'typewriter',
    position: [4.5, 0, -25.5],
    rotationY: -0.4,
    summary:
      'Chiếc máy chữ nhỏ gọn được Bác sử dụng để tự đánh máy nhiều bài báo, thư gửi đồng bào, chiến sĩ và các văn kiện quan trọng.',
    details: [
      'Bác thường tự tay đánh máy để giữ bí mật công tác và rèn luyện thói quen làm việc khoa học, ngăn nắp, tự lực.',
    ],
    locationRef: 'Điện Ánh Sáng · Hiện vật 3D',
    accentColor: '#C89B3C',
    imageUrl: '/images/exhibits/may-chu-hermes.jpg',
    imageCaption: 'Hiện vật máy chữ cơ học thế kỷ XX được trưng bày tại bảo tàng lịch sử.',
  },
  {
    id: 'ban-tuyen-ngon-3d',
    title: 'Đài Lưu Niệm Tuyên Ngôn Độc Lập',
    subtitle: '“Không có gì quý hơn độc lập, tự do”',
    year: '02/09/1945',
    zoneId: 'sanctuary',
    type: 'pedestal',
    artifactKind: 'declaration',
    position: [0, 0, -28.5],
    rotationY: 0,
    summary:
      'Trung tâm Điện Ánh Sáng tôn vinh bản Tuyên ngôn Độc lập và tư tưởng Hồ Chí Minh – ngọn hải đăng soi sáng sự nghiệp xây dựng và bảo vệ Tổ quốc.',
    details: [
      'Từ đây, du khách có thể mở Bản đồ 23 Di tích Quốc gia (tham khảo từ hochiminh.vn/bao-tang-3d) để tiếp tục khám phá các không gian 360° thực tế trên khắp mọi miền đất nước.',
    ],
    quote: '“Không có gì quý hơn độc lập, tự do!”',
    locationRef: 'Điện Ánh Sáng · Trung tâm Di sản',
    accentColor: '#C89B3C',
    imageUrl: '/images/exhibits/ban-tuyen-ngon-3d.jpg',
    imageCaption: 'Chân dung Chủ tịch Hồ Chí Minh (1946) – Người khai sinh nước Việt Nam Dân chủ Cộng hòa.',
  },
];

export const HERITAGE_SITES_23: HeritageSite[] = [
  { id: 1, name: 'Bảo tàng Hồ Chí Minh', region: 'Bắc', highlight: 'Ba Đình, Hà Nội – Trung tâm lưu giữ hàng vạn tư liệu, hiện vật về Bác.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-1.jpg' },
  { id: 2, name: 'Khu di tích Hồ Chí Minh tại Phủ Chủ tịch', region: 'Bắc', highlight: 'Nhà sàn, ao cá, vườn cây – nơi Bác sống và làm việc 1954–1969.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-2.jpg' },
  { id: 3, name: 'Khu di tích Làng Sen Kim Liên', region: 'Trung', highlight: 'Nam Đàn, Nghệ An – Quê nội và quê ngoại Hoàng Trù của Bác.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-3.jpg' },
  { id: 4, name: 'Khu di tích Bến Nhà Rồng', region: 'Nam', highlight: 'Quận 4, TP.HCM – Nơi Người ra đi tìm đường cứu nước ngày 5/6/1911.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-4.jpg' },
  { id: 5, name: 'Khu di tích Pác Bó', region: 'Bắc', highlight: 'Hà Quảng, Cao Bằng – Hang Cốc Bó, Suối Lê-nin, Núi Các Mác.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-5.jpg' },
  { id: 6, name: 'Khu di tích lịch sử ATK Định Hóa', region: 'Bắc', highlight: 'Thái Nguyên – Thủ đô gió ngàn trong kháng chiến chống Pháp.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-6.jpg' },
  { id: 7, name: 'Khu di tích lịch sử Đá Chông (K9)', region: 'Bắc', highlight: 'Ba Vì, Hà Nội – Khu căn cứ bí mật và nơi bảo quản thi hài Bác.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-7.jpg' },
  { id: 8, name: 'Khu di tích Tân Trào – Tuyên Quang', region: 'Bắc', highlight: 'Lán Nà Nưa, Đình Tân Trào, Cây đa Tân Trào – Thủ đô Khu giải phóng.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-8.jpg' },
  { id: 9, name: 'Bảo tàng Hồ Chí Minh – Chi nhánh Quân Khu 5', region: 'Trung', highlight: 'Đà Nẵng – Trưng bày tình cảm của Bác với đồng bào, chiến sĩ Khu 5.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-9.jpg' },
  { id: 10, name: 'Di tích Nhà số 5 Châu Văn Liêm', region: 'Nam', highlight: 'Quận 5, TP.HCM – Nơi Nguyễn Tất Thành dừng chân trước khi xuống tàu.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-10.jpg' },
  { id: 11, name: 'Di tích lịch sử 48 Hàng Ngang', region: 'Bắc', highlight: 'Hoàn Kiếm, Hà Nội – Nơi Bác soạn thảo bản Tuyên ngôn Độc lập.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-11.jpg' },
  { id: 12, name: 'Di tích nhà lưu niệm Bác Hồ ở Vạn Phúc', region: 'Bắc', highlight: 'Hà Đông, Hà Nội – Nơi Bác viết Lời kêu gọi Toàn quốc kháng chiến.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-12.jpg' },
  { id: 13, name: 'Bảo tàng Hồ Chí Minh – Thừa Thiên Huế', region: 'Trung', highlight: 'Lưu giữ ký ức 10 năm tuổi thơ và niên thiếu của Người tại Huế.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-13.jpg' },
  { id: 14, name: 'Tượng đài Nguyễn Sinh Sắc – Nguyễn Tất Thành', region: 'Trung', highlight: 'Quy Nhơn, Bình Định – Ghi dấu cuộc chia tay lịch sử của hai cha con.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-14.jpg' },
  { id: 15, name: 'Khu di tích Nguyễn Sinh Sắc', region: 'Nam', highlight: 'Cao Lãnh, Đồng Tháp – Nơi an nghỉ của cụ Phó bảng Nguyễn Sinh Sắc.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-15.jpg' },
  { id: 16, name: 'Bảo tàng Hồ Chí Minh – Chi nhánh ĐBSCL', region: 'Nam', highlight: 'Cần Thơ – Tình cảm sâu nặng của nhân dân miền Tây với Bác Hồ.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-16.jpg' },
  { id: 17, name: 'Khu Tưởng niệm Chủ tịch Hồ Chí Minh tại Cà Mau', region: 'Nam', highlight: 'Phường 1, TP. Cà Mau – Không gian văn hóa nơi đất mũi Tổ quốc.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-17.jpg' },
  { id: 18, name: 'Trung ương Cục Miền Nam', region: 'Nam', highlight: 'Tân Biên, Tây Ninh – Căn cứ địa đầu não cách mạng miền Nam.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-18.jpg' },
  { id: 19, name: 'Bảo tàng Hồ Chí Minh – Chi nhánh Bình Thuận', region: 'Trung', highlight: 'Phan Thiết – Gắn với mái trường Dục Thanh nơi thầy giáo Thành từng dạy.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-19.jpg' },
  { id: 20, name: 'Căn cứ Bộ Chỉ huy Miền', region: 'Nam', highlight: 'Lộc Ninh, Bình Phước – Di tích chỉ huy chiến dịch giải phóng miền Nam.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-20.jpg' },
  { id: 21, name: 'Quảng trường Tây Bắc và Tượng đài Bác Hồ', region: 'Bắc', highlight: 'Sơn La – Ghi dấu tình cảm của Bác với đồng bào các dân tộc Tây Bắc.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-21.jpg' },
  { id: 22, name: 'Khu Ủy Miền Đông Nam Bộ', region: 'Nam', highlight: 'Chiến khu Đ, Đồng Nai – Căn cứ kháng chiến gian khổ mà hào hùng.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-22.jpg' },
  { id: 23, name: 'Trung ương Cục Miền Nam (1961 – 1962)', region: 'Nam', highlight: 'Mã Đà, Vĩnh Cửu, Đồng Nai – Giai đoạn đầu thành lập Trung ương Cục.', url: 'https://hochiminh.vn/bao-tang-3d', imageUrl: '/images/sites/site-23.jpg' },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'Ngày 5/6/1911, từ Bến Nhà Rồng, người thanh niên Nguyễn Tất Thành đã lên con tàu nào để ra đi tìm đường cứu nước?',
    options: ['Amiral Latouche-Tréville', 'L’Orient', 'Le Paria', 'Bình Minh'],
    correctIndex: 0,
    explanation: 'Với tên gọi Văn Ba, Người làm phụ bếp trên tàu buôn Pháp Amiral Latouche-Tréville rời cảng Sài Gòn ngày 5/6/1911.',
  },
  {
    id: 2,
    question: 'Sau 30 năm bôn ba nước ngoài, Bác Hồ trở về Tổ quốc ngày 28/1/1941 tại địa danh nào?',
    options: ['Tân Trào (Tuyên Quang)', 'Pác Bó (Cao Bằng)', 'Định Hóa (Thái Nguyên)', 'Đá Chông (Hà Nội)'],
    correctIndex: 1,
    explanation: 'Người vượt mốc 108 biên giới Việt – Trung trở về hang Cốc Bó, Pác Bó, Cao Bằng ngày 28/1/1941.',
  },
  {
    id: 3,
    question: 'Bản Tuyên ngôn Độc lập được Chủ tịch Hồ Chí Minh soạn thảo tại căn nhà nào ở Hà Nội?',
    options: ['Số 5 Châu Văn Liêm', 'Số 48 Hàng Ngang', 'Lán Nà Nưa', 'Phủ Chủ tịch'],
    correctIndex: 1,
    explanation: 'Tại tầng 2 ngôi nhà số 48 Hàng Ngang (Hà Nội), Người đã hoàn thành bản Tuyên ngôn Độc lập lịch sử.',
  },
  {
    id: 4,
    question: 'Tập thơ "Nhật ký trong tù" gồm bao nhiêu bài thơ chữ Hán?',
    options: ['79 bài', '100 bài', '133 bài', '195 bài'],
    correctIndex: 2,
    explanation: 'Nhật ký trong tù gồm 133 bài thơ chữ Hán được Người sáng tác trong thời gian bị giam giữ ở Quảng Tây (1942–1943).',
  },
  {
    id: 5,
    question: 'Trước khi ra đi tìm đường cứu nước tại Sài Gòn, thầy giáo Nguyễn Tất Thành từng dạy học ở ngôi trường nổi tiếng nào?',
    options: ['Trường Quốc Học Huế', 'Trường Dục Thanh (Phan Thiết)', 'Trường Bưởi', 'Trường Pétrus Ký'],
    correctIndex: 1,
    explanation: 'Từ tháng 9/1910 đến đầu năm 1911, Người dạy học tại Trường Dục Thanh (Phan Thiết, Bình Thuận).',
  },
  {
    id: 6,
    question: 'Đôi dép cao su huyền thoại gắn bó với Bác Hồ suốt 22 năm được làm từ chất liệu gì?',
    options: ['Gỗ thông', 'Da thuộc', 'Lốp ô tô quân sự', 'Nhựa tổng hợp'],
    correctIndex: 2,
    explanation: 'Đôi dép được cắt từ chiếc lốp xe ô tô quân sự của thực dân Pháp thu được ở chiến khu Việt Bắc năm 1947.',
  },
  {
    id: 7,
    question: 'Chủ tịch Hồ Chí Minh sinh ngày 19/5/1890 tại quê ngoại Hoàng Trù và lớn lên tại quê nội Làng Sen thuộc tỉnh nào?',
    options: ['Hà Tĩnh', 'Nghệ An', 'Thanh Hóa', 'Quảng Bình'],
    correctIndex: 1,
    explanation: 'Làng Hoàng Trù và Làng Sen thuộc xã Kim Liên, huyện Nam Đàn, tỉnh Nghệ An.',
  },
  {
    id: 8,
    question: 'Tờ báo cách mạng bằng tiếng Pháp do Nguyễn Ái Quốc đồng sáng lập tại Paris năm 1922 có tên là gì?',
    options: ['Le Paria (Người Cùng Khổ)', 'Việt Nam Độc Lập', 'Thanh Niên', 'Cứu Quốc'],
    correctIndex: 0,
    explanation: 'Báo Le Paria (Người Cùng Khổ) ra số đầu tiên ngày 1/4/1922 tại Paris, là tiếng nói đoàn kết các dân tộc thuộc địa.',
  },
  {
    id: 9,
    question: 'Mùa xuân năm 1930, Nguyễn Ái Quốc đã chủ trì Hội nghị hợp nhất các tổ chức cộng sản để thành lập Đảng Cộng sản Việt Nam tại đâu?',
    options: ['Quảng Châu', 'Cửu Long (Hương Cảng)', 'Pác Bó (Cao Bằng)', 'Tân Trào (Tuyên Quang)'],
    correctIndex: 1,
    explanation: 'Hội nghị hợp nhất thành lập Đảng Cộng sản Việt Nam diễn ra tại bán đảo Cửu Long, Hương Cảng (Hồng Kông) đầu năm 1930.',
  },
  {
    id: 10,
    question: 'Bản Di chúc thiêng liêng được Chủ tịch Hồ Chí Minh khởi thảo và hoàn thiện trong khoảng thời gian nào?',
    options: ['1945 – 1954', '1954 – 1960', '1960 – 1964', '1965 – 1969'],
    correctIndex: 3,
    explanation: 'Bác Hồ bắt đầu viết những dòng đầu tiên của Di chúc vào tháng 5/1965 và sửa chữa, bổ sung hàng năm cho đến tháng 5/1969.',
  },
];
