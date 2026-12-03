import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type NotifyType = 'success' | 'error' | 'warning' | 'info' | 'confirm';

export interface NotifyItem {
  id: number;
  type: NotifyType;
  title: string;
  message: string;
  /** ms; 0 = chỉ đóng khi người dùng bấm */
  autoClose: number;
  /** thời điểm tạo (ms) */
  createdAt: number;
  /** popup xác nhận: nhãn hai nút */
  confirmText?: string;
  cancelText?: string;
  /** nút xác nhận màu đỏ (hành động phá huỷ: đăng xuất, huỷ đơn...) */
  danger?: boolean;
  icon?: string;
}

interface NotifyOptions {
  title?: string;
  autoClose?: number;
}

interface ConfirmOptions {
  title?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  icon?: string;
}

const DEFAULT_TITLE: Record<NotifyType, string> = {
  success: 'Thành công',
  error: 'Có lỗi xảy ra',
  warning: 'Lưu ý',
  info: 'Thông báo',
  confirm: 'Xác nhận',
};

const STORAGE_KEY = 'wini-pending-notify';

/**
 * Popup thông báo thay cho window.alert().
 * - Hiện lần lượt từng thông báo (hàng đợi), popup nằm ở AppComponent nên không mất khi đổi trang.
 * - Nếu trang bị reload ngay sau khi gọi (nhiều chỗ cũ gọi location.reload() cạnh alert),
 *   thông báo vừa tạo (trong 3 giây trước khi trang tải lại) được lưu vào sessionStorage
 *   và hiện lại sau khi tải xong. Popup cũ đang mở khi người dùng tự tải lại thì bỏ qua.
 */
@Injectable({ providedIn: 'root' })
export class NotifyService {
  private queue: NotifyItem[] = [];
  private seq = 0;
  private resolvers = new Map<number, (ok: boolean) => void>();
  readonly current$ = new BehaviorSubject<NotifyItem | null>(null);

  constructor(private zone: NgZone) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]') as NotifyItem[];
      sessionStorage.removeItem(STORAGE_KEY);
      saved.forEach(n => this.push(n.type, n.message, { title: n.title, autoClose: n.autoClose }));
    } catch { /* bỏ qua dữ liệu hỏng */ }

    window.addEventListener('beforeunload', () => {
      const recent = Date.now() - 3000;
      const pending = [this.current$.value, ...this.queue]
        .filter((n): n is NotifyItem => !!n && n.type !== 'confirm' && n.createdAt >= recent);
      if (pending.length) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pending));
    });
  }

  success(message: string, opts: NotifyOptions = {}) {
    return this.push('success', message, { autoClose: 3200, ...opts });
  }

  error(message: string, opts: NotifyOptions = {}) {
    return this.push('error', message, opts);
  }

  warning(message: string, opts: NotifyOptions = {}) {
    return this.push('warning', message, opts);
  }

  info(message: string, opts: NotifyOptions = {}) {
    return this.push('info', message, opts);
  }

  /**
   * Popup xác nhận 2 nút. Trả về true nếu người dùng bấm nút xác nhận.
   * VD: if (await notify.confirm('Bạn muốn đăng xuất?', { confirmText: 'Đăng xuất', danger: true })) {...}
   */
  confirm(message: string, opts: ConfirmOptions = {}): Promise<boolean> {
    return this.enqueue({
      type: 'confirm',
      title: opts.title || DEFAULT_TITLE.confirm,
      message,
      autoClose: 0,
      confirmText: opts.confirmText || 'Đồng ý',
      cancelText: opts.cancelText || 'Huỷ',
      danger: opts.danger,
      icon: opts.icon,
    });
  }

  /** Đóng popup đang hiện và chuyển sang thông báo kế tiếp. ok=false khi bấm Huỷ/Esc ở popup xác nhận. */
  close(id: number, ok = true) {
    const cur = this.current$.value;
    if (!cur || cur.id !== id) return;
    this.resolvers.get(id)?.(ok);
    this.resolvers.delete(id);
    this.current$.next(null);
    // chờ hiệu ứng đóng rồi mới hiện cái tiếp theo
    setTimeout(() => this.zone.run(() => this.next()), 180);
  }

  /** Trả về Promise hoàn tất khi người dùng đóng popup. */
  private push(type: NotifyType, message: string, opts: NotifyOptions): Promise<void> {
    return this.enqueue({
      type,
      title: opts.title || DEFAULT_TITLE[type],
      message,
      autoClose: opts.autoClose ?? 0,
    }).then(() => undefined);
  }

  private enqueue(data: Omit<NotifyItem, 'id' | 'createdAt'>): Promise<boolean> {
    const item: NotifyItem = { ...data, id: ++this.seq, message: (data.message || '').trim(), createdAt: Date.now() };
    const done = new Promise<boolean>(resolve => this.resolvers.set(item.id, resolve));
    this.zone.run(() => {
      this.queue.push(item);
      if (!this.current$.value) this.next();
    });
    return done;
  }

  private next() {
    if (this.current$.value) return;
    const item = this.queue.shift();
    if (item) this.current$.next(item);
  }
}
