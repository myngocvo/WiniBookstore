import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { ProductViewService } from 'src/services/ProductView/product-view.service';
import { NotifyService } from 'src/services/notify/notify.service';

export interface ReviewTarget {
  bookId: string;
  title: string;
  image?: string | null;
}

export interface ExistingReview {
  id: string;
  rating: number;
  comment: string;
  ngayCommemt?: string;
}

/**
 * Hộp thoại viết / sửa đánh giá sách.
 * - existing = null → tạo đánh giá mới (chỉ mở từ đơn hàng đã hoàn thành).
 * - existing có giá trị → sửa đánh giá của chính tài khoản đang đăng nhập.
 */
@Component({
  selector: 'app-review-editor',
  templateUrl: './review-editor.component.html',
  styleUrls: ['./review-editor.component.css'],
})
export class ReviewEditorComponent implements OnInit {
  @Input() book!: ReviewTarget;
  @Input() customerId = '';
  @Input() existing: ExistingReview | null = null;
  @Output() saved = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  rating = 5;
  hover = 0;
  comment = '';
  saving = false;
  readonly maxLength = 500;
  readonly labels = ['', 'Rất tệ', 'Chưa hài lòng', 'Bình thường', 'Hài lòng', 'Tuyệt vời'];
  readonly quickTags = ['Nội dung hay', 'Bản in đẹp', 'Đóng gói cẩn thận', 'Giao hàng nhanh', 'Đáng đọc lại'];

  constructor(private reviews: ProductViewService, private notify: NotifyService) { }

  ngOnInit() {
    if (this.existing) {
      this.rating = this.existing.rating || 5;
      this.comment = this.existing.comment || '';
    }
  }

  get shownRating() { return this.hover || this.rating; }

  addTag(tag: string) {
    if (this.comment.includes(tag)) return;
    this.comment = (this.comment.trim() ? this.comment.trim().replace(/[.,]?$/, ', ') : '') + tag;
  }

  save() {
    const comment = this.comment.trim();
    if (comment.length < 5) {
      this.notify.warning('Hãy viết ít nhất vài từ cảm nhận về cuốn sách.', { title: 'Nhận xét quá ngắn' });
      return;
    }
    this.saving = true;
    const now = new Date().toISOString();
    const req = this.existing
      ? this.reviews.updateProductReview(this.existing.id, {
        id: this.existing.id, customerId: this.customerId, bookId: this.book.bookId,
        rating: this.rating, comment, ngayCommemt: now,
      } as any)
      : this.reviews.addProductReview({
        customerId: this.customerId, bookId: this.book.bookId, rating: this.rating, comment, ngayCommemt: now,
      });
    req.subscribe({
      next: () => {
        this.saving = false;
        this.notify.success(this.existing ? 'Đánh giá của bạn đã được cập nhật.' : 'Cảm ơn bạn đã chia sẻ cảm nhận về cuốn sách!',
          { title: this.existing ? 'Đã cập nhật đánh giá' : 'Đã gửi đánh giá' });
        this.saved.emit();
      },
      error: (err) => {
        this.saving = false;
        this.notify.error(err?.error?.message || 'Không thể lưu đánh giá lúc này. Vui lòng thử lại.', { title: 'Lưu đánh giá thất bại' });
      },
    });
  }

  close() {
    if (!this.saving) this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  onEsc() { this.close(); }
}
