/**
 * Dữ liệu mẫu cho chế độ demo (không cần backend).
 * Cấu trúc bám theo các bảng SQL của backend QLCHS (Entities/*.cs).
 * Ảnh sách / tác giả nằm trong src/assets/mock.
 */

export interface MockDb {
  categories: any[];
  authors: any[];
  suppliers: any[];
  books: any[];
  bookdetails: any[];
  bookimgs: any[];
  customers: any[];
  users: any[];
  vouchers: any[];
  carts: any[];
  bills: any[];
  orders: any[];
  reviews: any[];
  otps: any[];
}

const AUTHOR_IMG = (f: string) => `assets/mock/authors/${f}.jpg`;
const NO_AUTHOR_IMG = AUTHOR_IMG('AnDanh');

const categories = [
  { id: 'C01', name: 'Văn học Việt Nam' },
  { id: 'C02', name: 'Kinh tế' },
  { id: 'C03', name: 'Tâm lý - Kỹ năng sống' },
  { id: 'C04', name: 'Ngoại ngữ' },
  { id: 'C05', name: 'Văn học nước ngoài' },
  { id: 'C06', name: 'Truyện dài thiếu niên' },
  { id: 'C07', name: 'Thơ ca - Kịch' },
  { id: 'C08', name: 'Kinh doanh - Tài chính' },
];

const authors = [
  { id: 'A001', name: 'Ngô Tất Tố', image: AUTHOR_IMG('NgoTatTo'), description: 'Nhà văn, nhà báo hiện thực xuất sắc trước Cách mạng tháng Tám, tác giả "Tắt đèn", "Lều chõng".' },
  { id: 'A002', name: 'Nam Cao', image: AUTHOR_IMG('NamCao'), description: 'Nhà văn hiện thực lớn với những truyện ngắn về người nông dân và trí thức nghèo.' },
  { id: 'A003', name: 'Vũ Trọng Phụng', image: AUTHOR_IMG('VuTrongPhung'), description: '"Ông vua phóng sự đất Bắc", tác giả "Số đỏ", "Giông tố".' },
  { id: 'A004', name: 'Nguyễn Minh Châu', image: AUTHOR_IMG('NguyenMinhChau'), description: 'Nhà văn tiêu biểu của văn học Việt Nam thời kỳ đổi mới.' },
  { id: 'A005', name: 'Thạch Lam', image: AUTHOR_IMG('ThachLam'), description: 'Thành viên Tự Lực văn đoàn, nổi tiếng với lối văn nhẹ nhàng, giàu chất thơ.' },
  { id: 'A006', name: 'Nguyễn Khuyến', image: AUTHOR_IMG('NguyenKhuyen'), description: 'Nhà thơ "Tam nguyên Yên Đổ", bậc thầy thơ Nôm trào phúng và trữ tình.' },
  { id: 'A007', name: 'Nguyễn Du', image: AUTHOR_IMG('NguyenDu'), description: 'Đại thi hào dân tộc, tác giả kiệt tác "Truyện Kiều".' },
  { id: 'A008', name: 'Hồ Chí Minh', image: AUTHOR_IMG('HoChiMinh'), description: 'Lãnh tụ, nhà thơ, tác giả tập thơ "Nhật ký trong tù".' },
  { id: 'A009', name: 'Lưu Quang Vũ', image: AUTHOR_IMG('LuuQuangVu'), description: 'Nhà viết kịch tài năng với "Hồn Trương Ba, da hàng thịt".' },
  { id: 'A010', name: 'Nguyễn Nhật Ánh', image: AUTHOR_IMG('NguyenNhatAnh'), description: 'Nhà văn của tuổi thơ với hàng loạt truyện dài được yêu thích.' },
  { id: 'A011', name: 'Dale Carnegie', image: AUTHOR_IMG('DaleCarnegie'), description: 'Tác giả "Đắc nhân tâm", cuốn sách kỹ năng sống bán chạy nhất mọi thời đại.' },
  { id: 'A012', name: 'Michael Sandel', image: AUTHOR_IMG('MichaelSandel'), description: 'Giáo sư triết học chính trị tại Đại học Harvard.' },
  { id: 'A013', name: 'Maria Nemeth', image: AUTHOR_IMG('MariaNemethPhD'), description: 'Tiến sĩ tâm lý học, chuyên gia về mối quan hệ giữa con người và tiền bạc.' },
  { id: 'A014', name: 'José Mauro de Vasconcelos', image: AUTHOR_IMG('Vasconcelos'), description: 'Nhà văn Brazil, tác giả "Cây cam ngọt của tôi".' },
  { id: 'A015', name: 'Nguyễn Đoàn Minh Thư', image: AUTHOR_IMG('NguyenDoanMinhThu'), description: 'Tác giả trẻ viết về sức khỏe tinh thần và những người nghĩ nhiều.' },
  { id: 'A016', name: 'Trâu Hoành Minh', image: NO_AUTHOR_IMG, description: 'Tác giả sách tâm lý học ứng dụng.' },
  { id: 'A017', name: 'Lim Sewon', image: NO_AUTHOR_IMG, description: 'Nhà văn Hàn Quốc.' },
  { id: 'A018', name: 'Nguyễn Minh Tuấn', image: NO_AUTHOR_IMG, description: 'PGS.TS Kinh tế, giảng viên đại học.' },
  { id: 'A019', name: 'John Perkins', image: NO_AUTHOR_IMG, description: 'Tác giả "Lời thú tội của một sát thủ kinh tế".' },
  { id: 'A020', name: 'Roger LeRoy Miller', image: NO_AUTHOR_IMG, description: 'Nhà kinh tế học người Mỹ.' },
  { id: 'A021', name: 'Thomas Sowell', image: NO_AUTHOR_IMG, description: 'Nhà kinh tế học, tác giả "Basic Economics".' },
  { id: 'A022', name: 'Robbie Kellman Baxter', image: NO_AUTHOR_IMG, description: 'Chuyên gia chiến lược kinh doanh theo mô hình thành viên.' },
  { id: 'A023', name: 'Steven E. Landsburg', image: NO_AUTHOR_IMG, description: 'Giáo sư kinh tế học, Đại học Rochester.' },
  { id: 'A024', name: 'Randall Lane', image: NO_AUTHOR_IMG, description: 'Biên tập viên tạp chí Forbes.' },
  { id: 'A025', name: 'Michael Goodwin', image: NO_AUTHOR_IMG, description: 'Tác giả truyện tranh kinh tế "Economix".' },
  { id: 'A026', name: 'Alvin E. Roth', image: NO_AUTHOR_IMG, description: 'Nhà kinh tế học đoạt giải Nobel năm 2012.' },
  { id: 'A027', name: 'The Windy', image: NO_AUTHOR_IMG, description: 'Nhóm tác giả sách học tiếng Anh.' },
  { id: 'A028', name: 'Mai Lan Hương', image: NO_AUTHOR_IMG, description: 'Tác giả bộ sách ngữ pháp tiếng Anh quen thuộc.' },
];

const suppliers = [
  { id: 'S01', name: 'NXB Trẻ', email: 'hopthubandoc@nxbtre.com.vn', description: 'Nhà xuất bản Trẻ TP.HCM', phone: '02839316289' },
  { id: 'S02', name: 'NXB Kim Đồng', email: 'info@nxbkimdong.com.vn', description: 'Nhà xuất bản dành cho thiếu nhi', phone: '02439434730' },
  { id: 'S03', name: 'NXB Văn Học', email: 'info@nxbvanhoc.com.vn', description: 'Nhà xuất bản Văn Học', phone: '02438222135' },
  { id: 'S04', name: 'Nhã Nam', email: 'info@nhanam.vn', description: 'Công ty Văn hóa & Truyền thông Nhã Nam', phone: '02435146875' },
  { id: 'S05', name: 'Alpha Books', email: 'info@alphabooks.vn', description: 'Công ty Cổ phần Sách Alpha', phone: '02437225555' },
  { id: 'S06', name: 'MCBooks', email: 'contact@mcbooks.vn', description: 'Sách ngoại ngữ MCBooks / Zenbooks', phone: '02437921466' },
];

// [id, title, authorId, supplierId, unitPrice, pricePercent, year, quantity, categoryId, pages, dimensions, description]
const bookRows: [string, string, string, string, number, number, number, number, string, number, string, string][] = [
  ['B1000', 'Tuyển tập Ngô Tất Tố', 'A001', 'S03', 135000, 0.1, 2020, 40, 'C01', 512, '16 x 24 cm', 'Tuyển chọn những tác phẩm tiêu biểu của Ngô Tất Tố: Tắt đèn, Lều chõng, Việc làng cùng nhiều phóng sự đặc sắc.'],
  ['B1001', 'Tuyển tập Nam Cao', 'A002', 'S03', 125000, 0.15, 2021, 35, 'C01', 480, '16 x 24 cm', 'Những truyện ngắn và tiểu thuyết xuất sắc của Nam Cao: Chí Phèo, Lão Hạc, Đời thừa, Sống mòn...'],
  ['B1002', 'Truyện ngắn Vũ Trọng Phụng', 'A003', 'S03', 98000, 0.1, 2019, 28, 'C01', 360, '14.5 x 20.5 cm', 'Tập hợp những truyện ngắn sắc sảo, giàu tính trào phúng của Vũ Trọng Phụng.'],
  ['B1003', 'Tuyển tập truyện ngắn hay nhất của Nguyễn Minh Châu', 'A004', 'S03', 110000, 0.05, 2020, 30, 'C01', 420, '14.5 x 20.5 cm', 'Chiếc thuyền ngoài xa, Bến quê, Mảnh trăng cuối rừng... những truyện ngắn làm nên tên tuổi Nguyễn Minh Châu.'],
  ['B1004', 'Hai đứa trẻ', 'A005', 'S02', 45000, 0, 2022, 60, 'C01', 96, '13 x 19 cm', 'Truyện ngắn nổi tiếng của Thạch Lam về phố huyện nghèo và hai đứa trẻ đợi chuyến tàu đêm.'],
  ['B1005', 'Thơ Nguyễn Khuyến', 'A006', 'S02', 52000, 0.1, 2021, 45, 'C07', 168, '13 x 19 cm', 'Tuyển tập thơ Nôm và thơ chữ Hán tiêu biểu của Nguyễn Khuyến, có chú giải.'],
  ['B1006', 'Truyện Kiều', 'A007', 'S02', 79000, 0.1, 2022, 70, 'C07', 312, '14.5 x 20.5 cm', 'Kiệt tác "Đoạn trường tân thanh" của đại thi hào Nguyễn Du, bản có chú giải của Đào Duy Anh.'],
  ['B1007', 'Nhật ký trong tù', 'A008', 'S03', 58000, 0, 2020, 50, 'C07', 200, '13 x 19 cm', 'Tập thơ chữ Hán Chủ tịch Hồ Chí Minh viết trong thời gian bị giam giữ ở Quảng Tây (1942-1943).'],
  ['B1008', 'Hồn Trương Ba, da hàng thịt', 'A009', 'S02', 62000, 0.05, 2021, 38, 'C07', 220, '13 x 19 cm', 'Vở kịch nổi tiếng của Lưu Quang Vũ về khát vọng được sống là chính mình.'],
  ['B2000', 'Hành tinh của một kẻ nghĩ nhiều', 'A015', 'S04', 96000, 0.2, 2021, 55, 'C03', 220, '13 x 20.5 cm', 'Hành trình đi qua những nỗi lo âu, suy nghĩ miên man của người trẻ và cách để sống nhẹ nhàng hơn.'],
  ['B2001', 'Năng lượng của tiền', 'A013', 'S05', 129000, 0.15, 2020, 25, 'C08', 340, '14.5 x 20.5 cm', 'Quản lý và thu hút sự thịnh vượng tài chính dựa trên các quy luật tâm thức.'],
  ['B2002', 'Tâm lý học tính cách', 'A016', 'S05', 119000, 0.1, 2022, 42, 'C03', 380, '14.5 x 20.5 cm', 'Hiểu bản thân và người khác thông qua các mô hình tính cách trong tâm lý học.'],
  ['B2003', 'Làm gì có ai thật lòng muốn chết', 'A017', 'S04', 108000, 0.1, 2023, 33, 'C03', 256, '13 x 20.5 cm', 'Những câu chuyện chữa lành dành cho những ai đang mệt mỏi với cuộc sống.'],
  ['B2004', 'Giai thoại về các thiên tài', 'A016', 'S05', 89000, 0.05, 2021, 20, 'C03', 288, '14.5 x 20.5 cm', 'Hành trình khám phá tài năng qua những giai thoại thú vị về các thiên tài nhân loại.'],
  ['B2005', 'Kinh tế vĩ mô', 'A018', 'S01', 145000, 0, 2020, 18, 'C02', 420, '19 x 27 cm', 'Giáo trình Kinh tế vĩ mô dành cho sinh viên các trường đại học khối kinh tế.'],
  ['B2006', 'Lời thú tội của một sát thủ kinh tế', 'A019', 'S05', 159000, 0.2, 2022, 30, 'C02', 480, '16 x 24 cm', 'Cuốn sách gây chấn động về những "sát thủ kinh tế" và cách các cường quốc chi phối thế giới.'],
  ['B2007', 'Cách nền kinh tế vận hành', 'A020', 'S05', 139000, 0.1, 2021, 22, 'C02', 360, '16 x 24 cm', 'Giải thích dễ hiểu những nguyên lý cơ bản giúp nền kinh tế vận hành.'],
  ['B2008', 'Basic Economics - Kinh tế học cơ bản', 'A021', 'S05', 249000, 0.15, 2022, 15, 'C02', 720, '16 x 24 cm', 'Kinh tế học cơ bản, A bờ cờ kinh tế học nhập môn cho nhà đầu tư.'],
  ['B2009', 'The Membership Economy - Kinh tế thành viên', 'A022', 'S05', 169000, 0.1, 2021, 26, 'C08', 384, '16 x 24 cm', 'Làm thế nào để xây dựng lòng trung thành khách hàng bằng mô hình kinh doanh thành viên.'],
  ['B2010', 'Luật chơi công bằng', 'A023', 'S05', 149000, 0.05, 2020, 24, 'C02', 320, '14.5 x 20.5 cm', 'Con cái dạy chúng ta về kinh tế học, giá trị và ý nghĩa cuộc đời ra sao?'],
  ['B2011', 'Để tự do tài chính từ con đường kinh doanh', 'A024', 'S05', 135000, 0.1, 2023, 40, 'C08', 300, '14.5 x 20.5 cm', 'Khởi tạo, đầu tư, dự trữ và tự do - lộ trình tự do tài chính qua kinh doanh.'],
  ['B2012', 'Economix', 'A025', 'S05', 189000, 0.15, 2021, 19, 'C08', 304, '17 x 24 cm', 'Các nền kinh tế vận hành (và không vận hành) thế nào và tại sao - bằng truyện tranh.'],
  ['B2013', 'Ai được gì và tại sao', 'A026', 'S05', 139000, 0.1, 2022, 21, 'C02', 352, '14.5 x 20.5 cm', 'Kinh tế học về thị trường ghép cặp từ nhà kinh tế học đoạt giải Nobel Alvin Roth.'],
  ['B2014', 'Đắc nhân tâm', 'A011', 'S01', 86000, 0.2, 2022, 120, 'C03', 320, '14.5 x 20.5 cm', 'Nghệ thuật thu phục lòng người - cuốn sách kỹ năng sống kinh điển của Dale Carnegie.'],
  ['B2015', 'Phải trái đúng sai', 'A012', 'S01', 155000, 0.1, 2021, 27, 'C05', 448, '16 x 24 cm', 'Justice: What\'s the right thing to do? - Những tình huống đạo đức hấp dẫn từ giảng đường Harvard.'],
  ['B2016', 'Cây cam ngọt của tôi', 'A014', 'S04', 108000, 0.15, 2020, 65, 'C05', 244, '14 x 20.5 cm', 'Câu chuyện cảm động về cậu bé Zezé và cây cam ngọt - người bạn tâm giao của tuổi thơ.'],
  ['B2017', 'Tắt đèn', 'A001', 'S03', 68000, 0.05, 2021, 55, 'C01', 236, '13 x 19 cm', 'Tiểu thuyết hiện thực về số phận chị Dậu và người nông dân dưới ách sưu thuế.'],
  ['B2018', 'Lều chõng', 'A001', 'S03', 72000, 0, 2020, 30, 'C01', 268, '13 x 19 cm', 'Tiểu thuyết phóng sự về chế độ khoa cử thời phong kiến.'],
  ['B2019', 'Số đỏ', 'A003', 'S03', 75000, 0.1, 2022, 48, 'C01', 280, '13 x 19 cm', 'Kiệt tác trào phúng về Xuân Tóc Đỏ và xã hội thành thị Hà Nội thập niên 1930.'],
  ['B2020', 'Trúng số độc đắc', 'A003', 'S03', 72000, 0.05, 2021, 26, 'C01', 252, '13 x 19 cm', 'Tiểu thuyết của Vũ Trọng Phụng về sự tha hóa khi đồng tiền lên ngôi.'],
  ['B2021', 'Dứt tình', 'A003', 'S03', 69000, 0, 2021, 22, 'C01', 236, '13 x 19 cm', 'Tiểu thuyết tình cảm - xã hội của Vũ Trọng Phụng.'],
  ['B2022', 'Giông tố', 'A003', 'S03', 89000, 0.1, 2020, 31, 'C01', 400, '13 x 19 cm', 'Tiểu thuyết phơi bày bộ mặt xã hội thực dân nửa phong kiến qua nhân vật Nghị Hách.'],
  ['B2100', 'Tự học 2000 từ vựng tiếng Anh theo chủ đề', 'A027', 'S06', 99000, 0.2, 2023, 80, 'C04', 240, '14.5 x 20.5 cm', 'Học từ vựng tiếng Anh theo chủ đề, kèm audio và flashcard.'],
  ['B2101', 'Giải thích ngữ pháp tiếng Anh', 'A028', 'S06', 179000, 0.15, 2022, 60, 'C04', 520, '19 x 27 cm', 'Giải thích ngữ pháp tiếng Anh với bài tập và đáp án - tái bản 2022.'],
  ['B2102', 'Động từ bất quy tắc & ngữ pháp tiếng Anh căn bản', 'A028', 'S06', 79000, 0.1, 2022, 75, 'C04', 200, '14.5 x 20.5 cm', 'Tổng hợp động từ bất quy tắc và ngữ pháp tiếng Anh căn bản.'],
  ['B2103', 'Các lỗi thường gặp trong tiếng Anh', 'A028', 'S06', 109000, 0.1, 2021, 44, 'C04', 300, '16 x 24 cm', 'Common mistakes in English - nhận biết và sửa những lỗi phổ biến.'],
  ['B2104', 'Ngữ pháp tiếng Anh', 'A028', 'S06', 149000, 0.15, 2023, 66, 'C04', 460, '16 x 24 cm', 'Ngữ pháp tiếng Anh toàn diện - tái bản 2023 có chỉnh sửa.'],
  ['B2105', 'Con chim xanh biếc bay về', 'A010', 'S01', 145000, 0.1, 2020, 70, 'C06', 400, '13 x 20 cm', 'Truyện dài của Nguyễn Nhật Ánh về tình yêu, tình bạn giữa Sài Gòn hiện đại.'],
  ['B2106', 'Kính vạn hoa - Tập 5', 'A010', 'S02', 55000, 0, 2021, 90, 'C06', 260, '13 x 19 cm', 'Bộ truyện Kính vạn hoa - những cuộc phiêu lưu của Quý ròm, Tiểu Long và nhỏ Hạnh.'],
  ['B2107', 'Cô gái đến từ hôm qua', 'A010', 'S01', 95000, 0.1, 2022, 85, 'C06', 228, '13 x 20 cm', 'Câu chuyện tình học trò trong trẻo giữa Thư và cô bạn "đến từ hôm qua".'],
  ['B2108', 'Người Quảng đi ăn mì Quảng', 'A010', 'S01', 98000, 0.05, 2021, 40, 'C06', 256, '13 x 20 cm', 'Tạp văn dí dỏm của Nguyễn Nhật Ánh về quê hương xứ Quảng.'],
  ['B2109', 'Cho tôi xin một vé đi tuổi thơ', 'A010', 'S01', 85000, 0.1, 2022, 100, 'C06', 220, '13 x 20 cm', 'Tác phẩm đoạt giải Văn học ASEAN, đưa người đọc trở về thế giới tuổi thơ.'],
  ['B2110', 'Chú bé rắc rối', 'A010', 'S01', 80000, 0, 2021, 50, 'C06', 196, '13 x 20 cm', 'Câu chuyện hài hước, cảm động về cậu bé Hiền và những rắc rối tuổi học trò.'],
  ['B2111', 'Bong bóng lên trời', 'A010', 'S01', 80000, 0.05, 2021, 55, 'C06', 188, '13 x 20 cm', 'Truyện dài về cậu bé Thường bán bong bóng và tình bạn hồn nhiên.'],
  ['B2112', 'Hoa hồng xứ khác', 'A010', 'S01', 82000, 0, 2020, 45, 'C06', 204, '13 x 20 cm', 'Câu chuyện tình học trò đầy những rung động đầu đời.'],
  ['B2113', 'Làm bạn với bầu trời', 'A010', 'S01', 115000, 0.1, 2019, 60, 'C06', 228, '13 x 20 cm', 'Câu chuyện về cậu bé Gáo đặc biệt và tình bạn trong trẻo.'],
  ['B2114', 'Bồ câu không đưa thư', 'A010', 'S01', 85000, 0.05, 2021, 52, 'C06', 212, '13 x 20 cm', 'Truyện dài về mối tình học trò qua những lá thư nhờ người khác viết hộ.'],
  ['B2115', 'Thương nhớ Trà Long', 'A010', 'S01', 90000, 0, 2020, 38, 'C06', 236, '13 x 20 cm', 'Tạp văn về quê hương, kỷ niệm và những điều bình dị.'],
];

const books = bookRows.map(r => ({
  id: r[0], title: r[1], authorId: r[2], supplierId: r[3], unitPrice: r[4], pricePercent: r[5],
  publishYear: r[6], available: true, quantity: r[7],
}));
const bookdetails = bookRows.map(r => ({
  bookId: r[0], categoryId: r[8], pages: r[9], dimensions: r[10], description: r[11],
}));
const bookimgs = bookRows.map(r => ({
  bookId: r[0],
  image0: `assets/mock/books/${r[0]}-0.jpg`,
  image1: `assets/mock/books/${r[0]}-1.jpg`,
  image2: `assets/mock/books/${r[0]}-2.jpg`,
  image3: `assets/mock/books/${r[0]}-3.jpg`,
}));

// Tài khoản khách hàng demo: SĐT 0912345678 / mật khẩu 12345678
const customers = [
  { id: '0912345678', fullName: 'Nguyễn Văn An', photo: null, activated: true, password: '12345678', email: 'an.nguyen@example.com', gender: 'nam', address: '12 Lê Lợi, Phường Bến Nghé, Quận 1, Hồ Chí Minh', birthday: '2001-04-15T00:00:00', phone: '0912345678' },
  { id: '0987654321', fullName: 'Trần Thị Bình', photo: null, activated: true, password: '12345678', email: 'binh.tran@example.com', gender: 'nữ', address: '45 Trần Phú, Phường 4, Quận 5, Hồ Chí Minh', birthday: '1999-09-02T00:00:00', phone: '0987654321' },
  { id: '0905111222', fullName: 'Lê Hoàng Cường', photo: null, activated: true, password: '12345678', email: 'cuong.le@example.com', gender: 'nam', address: '8 Nguyễn Huệ, Phường Vĩnh Ninh, TP Huế, Thừa Thiên Huế', birthday: '2000-12-20T00:00:00', phone: '0905111222' },
  { id: '0938777888', fullName: 'Phạm Minh Duyên', photo: null, activated: true, password: '12345678', email: 'duyen.pham@example.com', gender: 'nữ', address: '102 Hai Bà Trưng, Phường Tân Định, Quận 1, Hồ Chí Minh', birthday: '2002-06-11T00:00:00', phone: '0938777888' },
];

// Tài khoản quản trị: admin@wini.vn / admin123 (Quản lý), staff@wini.vn / staff123 (Nhân viên)
const users = [
  { id: 'U001', fullName: 'Quản trị Wini', password: 'admin123', email: 'admin@wini.vn', phone: '0900000001', role: 'Quản lý' },
  { id: 'U002', fullName: 'Nhân viên bán hàng', password: 'staff123', email: 'staff@wini.vn', phone: '0900000002', role: 'Nhân viên' },
];

// quantity = số mã còn lại; issued = tổng số mã đã phát hành (để vẽ thanh "còn lại")
const vouchers = [
  { id: 'WINI10', quantity: 100, issued: 300, percentDiscount: 10, maxDiscount: 30000, dateBegin: '2026-01-01T00:00:00', dateEnd: '2027-12-31T00:00:00' },
  { id: 'SACHHAY20', quantity: 50, issued: 120, percentDiscount: 20, maxDiscount: 50000, dateBegin: '2026-06-01T00:00:00', dateEnd: '2027-06-30T00:00:00' },
  { id: 'FREESHIP', quantity: 200, issued: 250, percentDiscount: 100, maxDiscount: 20000, dateBegin: '2026-01-01T00:00:00', dateEnd: '2027-12-31T00:00:00' },
  { id: 'FLASH30', quantity: 6, issued: 60, percentDiscount: 30, maxDiscount: 60000, dateBegin: '2026-12-01T00:00:00', dateEnd: '2026-12-31T00:00:00' },
  { id: 'TET2026', quantity: 0, issued: 80, percentDiscount: 15, maxDiscount: 40000, dateBegin: '2026-01-15T00:00:00', dateEnd: '2026-02-28T00:00:00' },
];

const carts = [
  { id: 'B2014' + '0912345678', bookId: 'B2014', customerId: '0912345678' },
  { id: 'B2109' + '0912345678', bookId: 'B2109', customerId: '0912345678' },
  { id: 'B2016' + '0912345678', bookId: 'B2016', customerId: '0912345678' },
];

// Hóa đơn + chi tiết đơn hàng
type O = [string, number]; // [bookId, quantity]
interface BillExtra { note?: string; cancelReason?: string; receiverName?: string; receiverPhone?: string; shippingAddress?: string; }
const billSeeds: [string, string, string, string, string | null, string, O[], BillExtra?][] = [
  // [billId, customerId, ngày đặt, trạng thái đơn, trạng thái thanh toán, voucher|'', sách, thông tin thêm]
  ['HD0001', '0912345678', '2026-09-05T09:12:00', 'Đã Giao', 'Đã Thanh Toán', '', [['B2014', 1], ['B1006', 1]], { note: 'Giao giờ hành chính.' }],
  ['HD0002', '0987654321', '2026-09-18T14:40:00', 'Đã Giao', 'Paypal', '', [['B2016', 2]]],
  ['HD0003', '0905111222', '2026-10-02T19:05:00', 'Đã Giao', 'Vnpay', '', [['B2008', 1], ['B2006', 1]]],
  ['HD0004', '0938777888', '2026-10-21T10:30:00', 'Đã Giao', 'Đã Thanh Toán', 'WINI10', [['B2109', 1], ['B2107', 1], ['B2113', 1]]],
  ['HD0005', '0912345678', '2026-11-08T08:20:00', 'Đã Giao', 'Đã Thanh Toán', '', [['B2101', 1]]],
  ['HD0006', '0987654321', '2026-11-25T16:45:00', 'Đang Giao', 'Chưa Thanh Toán', '', [['B2019', 1], ['B2017', 1]]],
  ['HD0007', '0912345678', '2026-11-29T20:10:00', 'Đã Xác Nhận', 'Chưa Thanh Toán', '', [['B2000', 1]]],
  ['HD0008', '0905111222', '2026-12-01T11:00:00', 'Chờ Xác Nhận', 'Chưa Thanh Toán', 'SACHHAY20', [['B2105', 1], ['B2014', 2]]],
  ['HD0009', '0912345678', '2026-12-02T09:35:00', 'Chờ Xác Nhận', 'Chưa Thanh Toán', '', [['B2003', 1], ['B2002', 1]]],
  // --- Thêm đơn cho tài khoản demo 0912345678 ở đủ các trạng thái ---
  ['HD0010', '0912345678', '2026-10-12T15:20:00', 'Đã Giao', 'Paypal', 'WINI10', [['B2016', 1], ['B2109', 1], ['B2113', 1]], { note: 'Gói quà sinh nhật giúp mình nhé!' }],
  ['HD0011', '0912345678', '2026-10-28T10:05:00', 'Hủy Đơn', 'Chưa Thanh Toán', '', [['B2006', 1]], { cancelReason: 'Khách muốn đổi sang cuốn khác nên huỷ đơn.' }],
  ['HD0012', '0912345678', '2026-11-15T19:45:00', 'Đã Giao', 'Vnpay', 'SACHHAY20', [['B2008', 1], ['B2012', 1]]],
  ['HD0013', '0912345678', '2026-11-22T08:30:00', 'Hủy Đơn', 'Paypal', '', [['B2101', 1], ['B2104', 1]], { cancelReason: 'Sách tạm hết hàng tại kho. Đã hoàn tiền về tài khoản PayPal.' }],
  ['HD0014', '0912345678', '2026-11-27T14:10:00', 'Đang Giao', 'Chưa Thanh Toán', '', [['B2107', 1], ['B2111', 2]], {
    receiverName: 'Nguyễn Văn An', receiverPhone: '0912345678',
    shippingAddress: 'Tầng 5, Đường Nguyễn Thị Minh Khai, Phường Võ Thị Sáu, Quận 3, Hồ Chí Minh', note: 'Giao tới văn phòng, gọi trước 15 phút.' }],
  ['HD0015', '0912345678', '2026-11-30T21:00:00', 'Đang Giao', 'Paypal', 'WINI10', [['B2019', 1], ['B2022', 1], ['B2017', 1]]],
  ['HD0016', '0912345678', '2026-12-01T16:25:00', 'Đã Xác Nhận', 'Vnpay', '', [['B1006', 1], ['B1005', 1]]],
  ['HD0017', '0912345678', '2026-12-02T20:40:00', 'Chờ Xác Nhận', 'Paypal', 'SACHHAY20', [['B2105', 1], ['B2115', 1]], { note: 'Bọc sách giúp mình.' }],
];

const priceOf = (id: string) => {
  const b = books.find(x => x.id === id)!;
  return Math.round(b.unitPrice * (1 - b.pricePercent));
};
const SHIPPING_FEE = 20000;
const bills: any[] = [];
const orders: any[] = [];
for (const [billId, cid, date, status, pay, voucherId, items, extra = {}] of billSeeds) {
  const cust = customers.find(c => c.id === cid)!;
  const address = extra.shippingAddress || cust.address;
  let subtotal = 0;
  items.forEach(([bookId, qty], i) => {
    const line = priceOf(bookId) * qty;
    subtotal += line;
    orders.push({
      id: `${bookId}${billId}${i}`, customerId: cid, orderDate: date, address,
      description: date.replace('T', ' '), unitPrice: line, quantity: qty, bookId, billId,
    });
  });
  const v = vouchers.find(x => x.id === voucherId);
  const discountAmount = v ? Math.min(Math.round(subtotal * v.percentDiscount / 100), v.maxDiscount) : 0;
  bills.push({
    id: billId, userId: status === 'Chờ Xác Nhận' ? null : 'U002', voucherId: voucherId || null,
    billDate: date, status, paymentStatus: pay,
    paymentMethod: pay === 'Paypal' ? 'PayPal' : pay === 'Vnpay' ? 'VNPay' : 'COD',
    subtotal, shippingFee: SHIPPING_FEE, discountAmount,
    totalAmount: subtotal + SHIPPING_FEE - discountAmount,
    receiverName: extra.receiverName || cust.fullName,
    receiverPhone: extra.receiverPhone || cust.phone,
    shippingAddress: address,
    note: extra.note || null,
    cancelReason: extra.cancelReason || null,
  });
}

// Đánh giá sản phẩm. Các sách có trung bình 5 sao sẽ hiện ở mục "Sản phẩm nổi bật" trang chủ.
const reviewSeeds: [string, string, number, string, string][] = [
  ['B2014', '0912345678', 5, 'Sách kinh điển, đọc lại nhiều lần vẫn thấy hay.', '2026-09-10T10:00:00'],
  ['B2014', '0905111222', 5, 'Giao hàng nhanh, sách đẹp.', '2026-10-08T21:00:00'],
  ['B2016', '0987654321', 5, 'Đọc mà khóc luôn, rất cảm động.', '2026-09-25T22:15:00'],
  ['B2016', '0938777888', 5, 'Cuốn sách tuổi thơ tuyệt vời nhất.', '2026-10-30T19:00:00'],
  ['B2109', '0938777888', 5, 'Nguyễn Nhật Ánh chưa bao giờ làm mình thất vọng.', '2026-10-28T08:30:00'],
  ['B2109', '0912345678', 5, 'Đọc xong muốn quay lại tuổi thơ.', '2026-11-02T20:00:00'],
  ['B1006', '0912345678', 5, 'Bản in đẹp, có chú giải dễ hiểu.', '2026-09-12T09:00:00'],
  ['B2107', '0938777888', 5, 'Truyện nhẹ nhàng, dễ thương.', '2026-10-29T13:20:00'],
  ['B2113', '0938777888', 5, 'Rất xúc động, đáng đọc.', '2026-10-29T13:25:00'],
  ['B2008', '0905111222', 5, 'Kiến thức kinh tế nền tảng, viết dễ hiểu.', '2026-10-10T17:00:00'],
  ['B2019', '0987654321', 5, 'Trào phúng đỉnh cao, đọc cười suốt.', '2026-11-27T10:00:00'],
  ['B2105', '0905111222', 4, 'Truyện hay nhưng hơi dài.', '2026-11-03T15:00:00'],
  ['B2105', '0987654321', 5, 'Rất thích bối cảnh Sài Gòn trong truyện.', '2026-11-05T09:40:00'],
  ['B2006', '0905111222', 4, 'Nội dung gây sốc nhưng rất đáng suy ngẫm.', '2026-10-12T20:00:00'],
  ['B2101', '0912345678', 4, 'Giải thích kỹ, bài tập nhiều.', '2026-11-12T19:30:00'],
  ['B2000', '0938777888', 4, 'Đọc thấy mình trong đó.', '2026-11-18T23:00:00'],
  ['B2000', '0987654321', 3, 'Nội dung ổn, hơi ngắn.', '2026-11-20T12:00:00'],
  ['B2017', '0987654321', 5, 'Tác phẩm văn học hiện thực xuất sắc.', '2026-11-27T10:05:00'],
  ['B2003', '0905111222', 4, 'Nhẹ nhàng, chữa lành.', '2026-11-15T21:00:00'],
  ['B2100', '0938777888', 4, 'Học từ vựng hiệu quả.', '2026-11-22T07:45:00'],
];
const reviews = reviewSeeds.map((r, i) => ({
  id: `RV${(i + 1).toString().padStart(3, '0')}`, bookId: r[0], customerId: r[1], rating: r[2], comment: r[3], ngayCommemt: r[4],
}));

export function createSeed(): MockDb {
  return JSON.parse(JSON.stringify({
    categories, authors, suppliers, books, bookdetails, bookimgs,
    customers, users, vouchers, carts, bills, orders, reviews, otps: [],
  }));
}
