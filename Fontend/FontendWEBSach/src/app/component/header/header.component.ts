import { Component, ElementRef, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Category } from 'src/interfaces/Category';
import { BookDetailsViewModel } from 'src/interfaces/fullbook';
import { CustomerService } from 'src/services/customer/customer.service';
import { CustomermainService } from 'src/services/customermain/customermain.service';
import { BooksService } from 'src/services/Books/books.service';
import { CategoriesService } from 'src/services/Categories/categories.service';
import { NotifyService } from 'src/services/notify/notify.service';
import { avatarUrl, shortName } from 'src/services/avatar';
import { normalizeVi } from 'src/services/text';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  constructor(
    public notify: NotifyService,
    private router: Router,
    private customer: CustomerService,
    private customerMain: CustomermainService,
    private books: BooksService,
    private categoriesService: CategoriesService,
    private el: ElementRef<HTMLElement>,
  ) { }

  categories: Category[] = [];
  isModalVisible = false;
  isMapModalVisible = false;

  // ----- Người dùng đang đăng nhập -----
  me: { name: string; short: string; avatar: string | null } | null = null;
  avatarBroken = false;

  // ----- Tìm kiếm -----
  query = '';
  allBooks: BookDetailsViewModel[] = [];
  results: BookDetailsViewModel[] = [];
  totalMatches = 0;
  showDropdown = false;
  activeIndex = -1;
  private booksLoaded = false;

  ngOnInit() {
    this.categoriesService.Categories().subscribe({
      next: (res: any) => this.categories = res || [],
      error: (err) => console.error('Lỗi xảy ra khi lấy dữ liệu thể loại', err),
    });
    this.loadMe();
  }

  // ================= Tài khoản =================
  private loadMe() {
    if (!localStorage.getItem('access_token')) return;
    const id = this.customer.getClaimValue();
    if (!id) return;
    this.customerMain.CustomersId(id).subscribe({
      next: (c: any) => {
        if (!c) return;
        this.me = { name: c.fullName || c.phone, short: shortName(c.fullName || c.phone), avatar: avatarUrl(c.photo, 96) };
      },
      error: () => this.me = null,
    });
  }

  statusLogin() {
    if (localStorage.getItem('access_token')) {
      this.router.navigate(['user']);
    } else {
      this.isModalVisible = true;
    }
  }

  Cart() {
    if (localStorage.getItem('access_token')) {
      this.router.navigate(['cart']);
    } else {
      this.notify.warning('Vui lòng đăng nhập để xem giỏ hàng.', { title: 'Bạn chưa đăng nhập' });
    }
  }

  openMapModal() { this.isMapModalVisible = true; }
  closeMapModal() { this.isMapModalVisible = false; }

  navigateToCategory(categoryId: string) {
    this.router.navigate(['shop'], { queryParams: { cat: categoryId } });
  }

  // ================= Tìm kiếm =================
  /** Tải danh sách sách (kèm tác giả, ảnh, giá) lần đầu khi người dùng bấm vào ô tìm kiếm. */
  ensureBooks() {
    if (this.booksLoaded) return;
    this.booksLoaded = true;
    this.books.getBookDetailImages().subscribe({
      next: (res) => { this.allBooks = res || []; this.search(); },
      error: (err) => { this.booksLoaded = false; console.error('Lỗi xảy ra khi lấy dữ liệu sách', err); },
    });
  }

  onFocus() {
    this.ensureBooks();
    if (this.query.trim()) this.showDropdown = true;
  }

  search() {
    const q = normalizeVi(this.query);
    this.activeIndex = -1;
    if (!q) {
      this.results = [];
      this.totalMatches = 0;
      this.showDropdown = false;
      return;
    }
    const words = q.split(/\s+/);
    const scored = this.allBooks
      .map(b => {
        const title = normalizeVi(b.title);
        const author = normalizeVi(b.authorName);
        const hay = `${title} ${author} ${normalizeVi(b.categoryName)}`;
        if (!words.every(w => hay.includes(w))) return null;
        // ưu tiên: tên sách bắt đầu bằng từ khoá > tên sách chứa từ khoá > khớp tác giả/thể loại
        const score = title.startsWith(q) ? 0 : title.includes(q) ? 1 : author.includes(q) ? 2 : 3;
        return { b, score };
      })
      .filter((x): x is { b: BookDetailsViewModel; score: number } => !!x)
      .sort((a, z) => a.score - z.score || a.b.title.localeCompare(z.b.title, 'vi'));
    this.totalMatches = scored.length;
    this.results = scored.slice(0, 6).map(x => x.b);
    this.showDropdown = true;
  }

  onKeydown(e: KeyboardEvent) {
    if (!this.showDropdown && e.key !== 'Enter') return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.activeIndex = Math.min(this.results.length - 1, this.activeIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.activeIndex = Math.max(-1, this.activeIndex - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (this.activeIndex >= 0 && this.results[this.activeIndex]) this.openBook(this.results[this.activeIndex]);
      else this.submitSearch();
    } else if (e.key === 'Escape') {
      this.showDropdown = false;
    }
  }

  /** Nút kính lúp / Enter: mở trang Cửa hàng với kết quả tìm kiếm đầy đủ. */
  submitSearch() {
    const q = this.query.trim();
    this.showDropdown = false;
    this.router.navigate(['shop'], { queryParams: q ? { q } : {} });
  }

  clearSearch() {
    this.query = '';
    this.search();
  }

  openBook(b: BookDetailsViewModel) {
    this.showDropdown = false;
    const onProduct = location.pathname.startsWith('/product/');
    this.router.navigate(['product', `${b.title.replace(/\s+/g, '-')}-${b.bookId}`]).then(() => {
      if (onProduct) location.reload();
    });
  }

  salePrice(b: BookDetailsViewModel): number {
    return Math.round(b.unitPrice * (1 - (b.pricePercent || 0)));
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    const box = this.el.nativeElement.querySelector('.search-container');
    if (box && !box.contains(e.target as Node)) this.showDropdown = false;
  }
}
