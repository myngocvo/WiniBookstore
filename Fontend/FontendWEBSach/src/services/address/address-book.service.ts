import { Injectable } from '@angular/core';
import { environment } from 'src/app/environments/environment';

export type AddressLabel = 'Nhà riêng' | 'Văn phòng' | 'Khác';

export interface AddressEntry {
  id: string;
  receiver: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  label: AddressLabel;
  isDefault: boolean;
}

/** Chuỗi địa chỉ đầy đủ — đúng định dạng "số nhà, phường, quận, tỉnh" mà các trang cũ đang dùng. */
export function fullAddress(a: Pick<AddressEntry, 'street' | 'ward' | 'district' | 'province'>): string {
  return [a.street, a.ward, a.district, a.province].map(x => (x || '').trim()).filter(Boolean).join(', ');
}

/**
 * Sổ địa chỉ nhận hàng của khách.
 * Backend chỉ có một cột Customer.Address nên danh sách được lưu trong trình duyệt (theo từng khách);
 * địa chỉ MẶC ĐỊNH luôn được đồng bộ vào Customer.Address để đặt hàng / backend dùng đúng.
 */
@Injectable({ providedIn: 'root' })
export class AddressBookService {
  private key(customerId: string) { return `wini-addresses-${customerId}`; }

  list(customerId: string): AddressEntry[] {
    try {
      const raw = JSON.parse(localStorage.getItem(this.key(customerId)) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch { return []; }
  }

  save(customerId: string, items: AddressEntry[]) {
    // luôn có đúng một địa chỉ mặc định
    if (items.length && !items.some(a => a.isDefault)) items[0].isDefault = true;
    localStorage.setItem(this.key(customerId), JSON.stringify(items));
  }

  getDefault(customerId: string): AddressEntry | null {
    return this.list(customerId).find(a => a.isDefault) ?? null;
  }

  /**
   * Lần đầu: tạo sổ địa chỉ từ Customer.Address hiện có.
   * Ở chế độ demo, tài khoản mẫu được thêm sẵn một địa chỉ văn phòng để thấy tính năng nhiều địa chỉ.
   */
  ensureSeeded(customer: { id: string; fullName?: string; phone?: string; address?: string | null }): AddressEntry[] {
    let items = this.list(customer.id);
    if (items.length) return items;
    if (customer.address) {
      const parts = customer.address.split(',').map(p => p.trim()).filter(Boolean);
      const [province = '', district = '', ward = ''] = [parts[parts.length - 1], parts[parts.length - 2], parts[parts.length - 3]];
      items.push({
        id: this.newId(),
        receiver: customer.fullName || '',
        phone: customer.phone || '',
        province, district, ward,
        street: parts.slice(0, Math.max(0, parts.length - 3)).join(', '),
        label: 'Nhà riêng',
        isDefault: true,
      });
    }
    if (environment.useMockApi && customer.id === '0912345678') {
      items.push({
        id: this.newId(),
        receiver: customer.fullName || '',
        phone: customer.phone || '',
        province: 'Hồ Chí Minh',
        district: 'Quận 3',
        ward: 'Phường Võ Thị Sáu',
        street: 'Tầng 5, Đường Nguyễn Thị Minh Khai',
        label: 'Văn phòng',
        isDefault: !items.length,
      });
    }
    this.save(customer.id, items);
    return items;
  }

  newId(): string {
    return 'AD' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
}
