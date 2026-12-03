import { Component, ElementRef, HostListener, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { NotifyItem, NotifyService } from 'src/services/notify/notify.service';

@Component({
  selector: 'app-notify',
  templateUrl: './notify.component.html',
  styleUrls: ['./notify.component.css'],
})
export class NotifyComponent implements OnDestroy {
  item: NotifyItem | null = null;
  private timer?: ReturnType<typeof setTimeout>;
  private sub: Subscription;

  readonly icons: Record<string, string> = {
    success: 'check',
    error: 'error_outline',
    warning: 'priority_high',
    info: 'notifications_none',
    confirm: 'help_outline',
  };


  constructor(private notify: NotifyService, private el: ElementRef<HTMLElement>) {
    this.sub = this.notify.current$.subscribe(item => {
      clearTimeout(this.timer);
      this.item = item;
      if (item) {
        // Đưa focus vào nút "Đã hiểu": phím Enter sẽ đóng popup thay vì gửi lại form phía sau
        (document.activeElement as HTMLElement | null)?.blur?.();
        setTimeout(() => (this.el.nativeElement.querySelector<HTMLButtonElement>('.notify-cancel') ?? this.el.nativeElement.querySelector<HTMLButtonElement>('.notify-ok'))?.focus());
      }
      if (item?.autoClose) {
        this.timer = setTimeout(() => this.close(), item.autoClose);
      }
    });
  }

  close(ok = true) {
    if (this.item) this.notify.close(this.item.id, ok);
  }

  /** Bấm nền mờ / nút X / Esc: với popup xác nhận nghĩa là Huỷ */
  dismiss() {
    this.close(this.item?.type !== 'confirm');
  }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (!this.item) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      this.dismiss();
    } else if (e.key === 'Enter' && !(e.target as HTMLElement)?.closest?.('.notify-card')) {
      // Enter ở nơi khác (ví dụ ô nhập phía sau) không được kích hoạt form
      e.preventDefault();
      e.stopPropagation();
    }
  }

  ngOnDestroy() {
    clearTimeout(this.timer);
    this.sub.unsubscribe();
  }
}
