/** Bỏ dấu tiếng Việt + chữ thường để tìm kiếm không phân biệt dấu ("tat den" khớp "Tắt đèn"). */
export function normalizeVi(s: string | null | undefined): string {
  return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
}
