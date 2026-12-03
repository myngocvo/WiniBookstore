/** Cloud Cloudinary mà trang tài khoản dùng để tải ảnh đại diện lên. */
const CLOUD_NAME = 'dpk9xllkq';

/**
 * Đổi giá trị `customer.photo` thành URL ảnh.
 * - Ảnh tải lên Cloudinary được lưu dưới dạng public_id → dựng URL có cắt vuông theo khuôn mặt.
 * - Nếu đã là URL / data URL thì dùng nguyên.
 * - Không có ảnh → null (giao diện hiển thị avatar mặc định có icon người).
 */
export function avatarUrl(photo: string | null | undefined, size = 160): string | null {
  if (!photo || photo === 'null') return null;
  if (/^(https?:|data:|\/)/.test(photo)) return photo;
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/c_fill,g_face,w_${size},h_${size}/${photo}`;
}

/** Tên ngắn để hiển thị trên header: lấy tên gọi (từ cuối) của họ tên tiếng Việt. */
export function shortName(fullName: string | null | undefined): string {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : 'Bạn';
}
