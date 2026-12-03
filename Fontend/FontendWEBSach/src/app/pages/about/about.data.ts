/**
 * Nội dung trang "Thông tin" của Wini BookStore.
 * Đây là dữ liệu mẫu cho bản demo — chỉnh sửa trực tiếp file này để cập nhật thông tin thật.
 */

export interface Branch {
  id: string;
  name: string;
  tag: string;
  address: string;
  city: string;
  hours: string;
  weekend: string;
  area: string;
  features: string[];
  isFlagship?: boolean;
}

export const ABOUT = {
  brand: 'Wini BookStore',
  slogan: 'Mỗi trang sách — một thế giới mới',
  intro:
    'Wini BookStore là chuỗi nhà sách độc lập ra đời tại TP. Hồ Chí Minh, mang đến những đầu sách được tuyển chọn kỹ lưỡng ' +
    'về văn học Việt Nam, văn học nước ngoài, kinh tế, kỹ năng sống, ngoại ngữ và sách thiếu nhi. ' +
    'Chúng tôi tin rằng một hiệu sách tốt không chỉ để mua sách, mà còn là nơi người đọc tìm thấy cảm hứng, gặp gỡ và chia sẻ.',
  hotline: '0930 232 555',
  email: 'cskh@winibookstore.vn',
  headOffice: '578 Đường Nguyễn Duy, Phường 10, Quận 8, TP. Hồ Chí Minh',

  stats: [
    { value: '2018', label: 'Năm thành lập' },
    { value: '5', label: 'Chi nhánh trên toàn quốc' },
    { value: '8', label: 'Thể loại sách chủ lực' },
    { value: '4.5★', label: 'Đánh giá trung bình của độc giả' },
  ],

  story: [
    'Wini bắt đầu từ một kệ sách nhỏ trong căn phòng 20m² ở Quận 8, nơi những người bạn yêu sách cùng nhau chia sẻ ' +
    'các cuốn tiểu thuyết Việt Nam kinh điển cho sinh viên trong khu phố. Cái tên "Wini" là cách gọi thân mật của ' +
    '"Wisdom & Imagination" — tri thức và trí tưởng tượng, hai điều chúng tôi mong mỗi cuốn sách mang lại.',
    'Từ hiệu sách đầu tiên, Wini lớn dần nhờ sự ủng hộ của cộng đồng độc giả: mở cửa hàng trực tuyến, xây dựng tủ sách ' +
    'cho trường học, tổ chức câu lạc bộ đọc sách hằng tháng và có mặt tại Hà Nội, Đà Nẵng. Dù phát triển đến đâu, ' +
    'chúng tôi vẫn giữ tinh thần ban đầu: tư vấn tận tâm, chọn sách có chiều sâu và đối xử với mỗi độc giả như một người bạn.',
  ],

  milestones: [
    { year: '2018', title: 'Hiệu sách đầu tiên', text: 'Khai trương cửa hàng tại 578 Nguyễn Duy, Quận 8 với hơn 300 đầu sách văn học Việt Nam.' },
    { year: '2019', title: 'Ra mắt cửa hàng trực tuyến', text: 'Bán sách online, giao hàng toàn quốc và thanh toán khi nhận hàng.' },
    { year: '2020', title: 'Câu lạc bộ đọc sách Wini', text: 'Buổi đọc sách & trò chuyện cùng độc giả mỗi tháng, miễn phí cho thành viên.' },
    { year: '2021', title: 'Chi nhánh Quận 1', text: 'Không gian đọc sách kết hợp quầy cà phê nhỏ ngay trung tâm thành phố.' },
    { year: '2023', title: 'Mở rộng ra Hà Nội', text: 'Chi nhánh đầu tiên ở miền Bắc, gần phố sách Hà Nội.' },
    { year: '2024', title: 'Có mặt tại Đà Nẵng & Thủ Đức', text: 'Phục vụ cộng đồng sinh viên và độc giả miền Trung.' },
    { year: '2026', title: 'Giao diện mua sắm mới', text: 'Website được làm mới hoàn toàn, tìm sách và thanh toán nhanh hơn, hỗ trợ mã giảm giá.' },
  ],

  mission: {
    title: 'Sứ mệnh',
    text: 'Đưa những cuốn sách hay đến gần hơn với người đọc Việt — đúng sách, đúng người, đúng thời điểm — ' +
      'và nuôi dưỡng thói quen đọc trong cộng đồng.',
  },
  vision: {
    title: 'Tầm nhìn',
    text: 'Trở thành chuỗi nhà sách độc lập được độc giả tin chọn nhất Việt Nam, nơi mỗi chi nhánh là một ' +
      'không gian văn hoá đọc của khu phố.',
  },

  values: [
    { icon: 'auto_stories', title: 'Tuyển chọn có chiều sâu', text: 'Mỗi đầu sách trên kệ đều được đội ngũ biên tập đọc và đánh giá trước khi giới thiệu.' },
    { icon: 'volunteer_activism', title: 'Tận tâm như người bạn', text: 'Nhân viên Wini là những người đọc sách thật sự, sẵn sàng gợi ý cuốn sách hợp với bạn.' },
    { icon: 'verified', title: 'Minh bạch & tin cậy', text: 'Giá niêm yết rõ ràng, thông tin xuất bản đầy đủ, chính sách đổi trả công khai.' },
    { icon: 'diversity_3', title: 'Kết nối cộng đồng', text: 'Câu lạc bộ đọc sách, góc trao đổi sách cũ và các buổi gặp gỡ tác giả định kỳ.' },
  ],

  services: [
    { icon: 'local_shipping', title: 'Giao hàng toàn quốc', text: 'Phí giao hàng đồng giá 20.000đ, đóng gói chống sốc, bọc màng co cho sách mới.' },
    { icon: 'storefront', title: 'Nhận tại cửa hàng', text: 'Đặt online và nhận sách tại chi nhánh gần nhất, không mất phí giao hàng.' },
    { icon: 'redeem', title: 'Gói quà & thiệp', text: 'Gói quà theo chủ đề và viết thiệp tay theo yêu cầu cho những dịp đặc biệt.' },
    { icon: 'search', title: 'Đặt sách theo yêu cầu', text: 'Tìm giúp bạn những đầu sách hiếm, sách ngoại văn hoặc sách đã ngừng phát hành.' },
    { icon: 'school', title: 'Tủ sách trường học & doanh nghiệp', text: 'Tư vấn danh mục và cung cấp sách số lượng lớn với mức chiết khấu riêng.' },
    { icon: 'groups', title: 'Câu lạc bộ đọc sách', text: 'Sinh hoạt hằng tháng tại các chi nhánh, miễn phí cho thành viên Wini.' },
  ],

  branches: [
    {
      id: 'q8',
      name: 'Wini Quận 8',
      tag: 'Cửa hàng đầu tiên',
      address: '578 Đường Nguyễn Duy, Phường 10, Quận 8',
      city: 'TP. Hồ Chí Minh',
      hours: '8:00 – 21:30 (Thứ 2 – Thứ 6)',
      weekend: '8:00 – 22:00 (Thứ 7, Chủ nhật)',
      area: '220 m² · 2 tầng',
      features: ['Kho sách lớn nhất', 'Nhận hàng online', 'Góc thiếu nhi'],
      isFlagship: true,
    },
    {
      id: 'q1',
      name: 'Wini Quận 1',
      tag: 'Sách & cà phê',
      address: 'Đường Lê Thánh Tôn, Phường Bến Nghé, Quận 1',
      city: 'TP. Hồ Chí Minh',
      hours: '8:00 – 22:00 (Thứ 2 – Thứ 6)',
      weekend: '7:30 – 22:30 (Thứ 7, Chủ nhật)',
      area: '160 m²',
      features: ['Quầy cà phê', 'Sách ngoại văn', 'Gặp gỡ tác giả'],
    },
    {
      id: 'td',
      name: 'Wini Thủ Đức',
      tag: 'Gần làng đại học',
      address: 'Đường Võ Văn Ngân, Phường Linh Chiểu, TP. Thủ Đức',
      city: 'TP. Hồ Chí Minh',
      hours: '8:00 – 21:30 (Thứ 2 – Thứ 6)',
      weekend: '8:00 – 21:30 (Thứ 7, Chủ nhật)',
      area: '140 m²',
      features: ['Giáo trình & ngoại ngữ', 'Ưu đãi sinh viên', 'Góc tự học'],
    },
    {
      id: 'hn',
      name: 'Wini Hà Nội',
      tag: 'Chi nhánh miền Bắc',
      address: 'Phố Đinh Lễ, Phường Tràng Tiền, Quận Hoàn Kiếm',
      city: 'Hà Nội',
      hours: '8:00 – 21:30 (Thứ 2 – Thứ 6)',
      weekend: '8:00 – 22:00 (Thứ 7, Chủ nhật)',
      area: '180 m²',
      features: ['Văn học Việt Nam', 'Câu lạc bộ đọc sách', 'Gói quà'],
    },
    {
      id: 'dn',
      name: 'Wini Đà Nẵng',
      tag: 'Chi nhánh miền Trung',
      address: 'Đường Bạch Đằng, Phường Hải Châu 1, Quận Hải Châu',
      city: 'Đà Nẵng',
      hours: '8:00 – 21:30 (Thứ 2 – Thứ 6)',
      weekend: '8:00 – 22:00 (Thứ 7, Chủ nhật)',
      area: '150 m²',
      features: ['View sông Hàn', 'Sách du lịch', 'Nhận hàng online'],
    },
  ] as Branch[],

  policies: [
    { icon: 'local_shipping', title: 'Giao hàng', text: 'Phí đồng giá 20.000đ cho mọi đơn. Nội thành TP.HCM 1–2 ngày, các tỉnh 2–5 ngày làm việc.' },
    { icon: 'autorenew', title: 'Đổi trả', text: 'Đổi sách lỗi in ấn, thiếu trang hoặc giao nhầm trong vòng 7 ngày kể từ khi nhận hàng.' },
    { icon: 'payments', title: 'Thanh toán', text: 'Thanh toán khi nhận hàng (COD) hoặc qua PayPal. Hóa đơn được gửi kèm mỗi đơn hàng.' },
    { icon: 'sell', title: 'Mã giảm giá', text: 'Áp dụng một mã giảm giá cho mỗi đơn ở bước thanh toán, theo hạn mức và hạn dùng của từng mã.' },
  ],

  faqs: [
    { q: 'Tôi theo dõi đơn hàng ở đâu?', a: 'Đăng nhập và vào mục Tài khoản → Đơn hàng. Đơn được chia theo trạng thái: Chờ xác nhận, Đã xác nhận, Đang giao, Hoàn thành và Đã huỷ.' },
    { q: 'Tôi có thể huỷ đơn đã đặt không?', a: 'Bạn có thể liên hệ hotline 0930 232 555 để huỷ khi đơn còn ở trạng thái "Chờ xác nhận". Đơn đã giao cho đơn vị vận chuyển sẽ không huỷ được.' },
    { q: 'Wini có bán sách cũ không?', a: 'Wini chủ yếu bán sách mới. Một số chi nhánh có "Góc trao đổi sách cũ" để độc giả mang sách đến trao đổi miễn phí.' },
    { q: 'Làm sao để đặt sách số lượng lớn cho trường học hoặc công ty?', a: 'Gửi danh sách đầu sách và số lượng qua email cskh@winibookstore.vn, đội ngũ Wini sẽ báo giá chiết khấu trong 1–2 ngày làm việc.' },
    { q: 'Tham gia câu lạc bộ đọc sách như thế nào?', a: 'Chỉ cần có tài khoản Wini. Lịch sinh hoạt được đăng trên website và tại quầy thu ngân mỗi chi nhánh vào đầu tháng.' },
  ],
};
