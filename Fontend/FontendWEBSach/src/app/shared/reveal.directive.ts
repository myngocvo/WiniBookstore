import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit, Renderer2 } from '@angular/core';

/**
 * Hiệu ứng "hiện dần khi cuộn tới".
 *   <section appReveal>…</section>                     — trượt lên + hiện dần
 *   <div appReveal="zoom" [revealDelay]="i * 60">…</div> — phóng to nhẹ, so le theo vị trí
 *   <div class="grid" appReveal="stagger">…</div>     — các phần tử con hiện nối tiếp nhau
 * Kiểu: 'up' (mặc định) | 'zoom' | 'left' | 'right' | 'fade' | 'stagger'.
 *
 * An toàn: ngoài IntersectionObserver còn tự kiểm tra vị trí khi cuộn / đổi kích thước và sau 1,2 giây,
 * nên nội dung không bao giờ bị kẹt ở trạng thái ẩn. Tự tắt khi bật "giảm chuyển động".
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements OnInit, OnDestroy {
  @Input('appReveal') kind: '' | 'up' | 'zoom' | 'left' | 'right' | 'fade' | 'stagger' = 'up';
  @Input() revealDelay = 0;

  private io?: IntersectionObserver;
  private shown = false;
  private timer?: ReturnType<typeof setTimeout>;
  private failsafe?: ReturnType<typeof setTimeout>;
  /** IntersectionObserver luôn gọi callback một lần ngay sau observe(); nếu không thấy → coi như không hoạt động */
  private ioAlive = false;
  private readonly onScroll = () => this.checkInView();

  constructor(private el: ElementRef<HTMLElement>, private r: Renderer2, private zone: NgZone) { }

  ngOnInit() {
    const node = this.el.nativeElement;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    if (this.kind === 'stagger') {
      this.r.addClass(node, 'stagger');
    } else {
      this.r.addClass(node, 'reveal');
      this.r.addClass(node, `reveal--${this.kind || 'up'}`);
    }
    if (this.revealDelay) this.r.setStyle(node, 'transition-delay', `${Math.min(this.revealDelay, 600)}ms`);

    this.zone.runOutsideAngular(() => {
      if (typeof IntersectionObserver !== 'undefined') {
        this.io = new IntersectionObserver(entries => {
          this.ioAlive = true;
          if (entries.some(e => e.isIntersecting)) this.show();
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        this.io.observe(node);
      }
      // Dự phòng khi IntersectionObserver không chạy (tab nền, trình duyệt cũ...)
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('resize', this.onScroll, { passive: true });
      requestAnimationFrame(() => this.checkInView());
      this.timer = setTimeout(() => this.checkInView(true), 1200);
      // Lớp an toàn cuối: IntersectionObserver không phản hồi sau 2 giây → hiện luôn, không để nội dung bị ẩn
      this.failsafe = setTimeout(() => { if (!this.ioAlive) this.show(); }, 2000);
    });
  }

  /** Hiện nếu phần tử đã nằm trong (hoặc phía trên) khung nhìn. force=true: hiện luôn phần đã cuộn qua. */
  private checkInView(force = false) {
    if (this.shown) return;
    const rect = this.el.nativeElement.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (rect.top < vh - 40 && (rect.bottom > 0 || force)) this.show();
  }

  private show() {
    if (this.shown) return;
    this.shown = true;
    const node = this.el.nativeElement;
    this.r.addClass(node, 'is-in');
    // bỏ delay sau khi hiện để hover / chuyển động khác không bị trễ
    setTimeout(() => this.r.removeStyle(node, 'transition-delay'), 900 + this.revealDelay);
    this.cleanup();
  }

  private cleanup() {
    this.io?.disconnect();
    clearTimeout(this.timer);
    clearTimeout(this.failsafe);
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
  }

  ngOnDestroy() {
    this.cleanup();
  }
}
