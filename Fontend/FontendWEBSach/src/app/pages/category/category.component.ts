import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BooksService } from 'src/services/Books/books.service';
import { BookDetailsViewModel } from 'src/interfaces/fullbook';
import { normalizeVi } from 'src/services/text';

type SortKey = 'default' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

interface AuthorOption { id: string; name: string; count: number; }
interface CategoryOption { id: string; name: string; count: number; }
interface PricePreset { label: string; min: number; max: number; }

/**
 * Trang thể loại (/category/:id) và trang Cửa hàng (/shop — toàn bộ sách).
 * Tải toàn bộ sách một lần, sau đó lọc / sắp xếp / phân trang phía trình duyệt,
 * nên bộ lọc và số lượng luôn đúng khi chuyển trang.
 */
@Component({
  selector: 'app-category',
  templateUrl: './category.component.html',
  styleUrls: ['./category.component.css']
})
export class CategoryComponent implements OnInit {
  constructor(private route: ActivatedRoute, private router: Router, private book: BooksService) { }

  readonly pageSize = 8;
  page = 1;

  caId: string | null = null;
  categoryname: string | null = null;
  /** true khi ở trang /shop (tất cả thể loại) */
  isShop = false;
  /** Từ khoá tìm kiếm (/shop?q=...) */
  searchText = '';

  // ----- Thể loại (chọn nhiều, chỉ ở trang Cửa hàng) -----
  categories: CategoryOption[] = [];
  selectedCategories = new Set<string>();
  loading = true;

  /** Toàn bộ sách của thể loại */
  allBooks: BookDetailsViewModel[] = [];
  /** Sau khi lọc + sắp xếp */
  filtered: BookDetailsViewModel[] = [];
  /** Trang hiện tại */
  booksPagination: BookDetailsViewModel[] = [];

  // ----- Tác giả (chọn nhiều) -----
  authors: AuthorOption[] = [];
  selectedAuthors = new Set<string>();
  showAllAuthors = false;
  readonly authorPreview = 6;

  // ----- Giá (khoảng giá sau giảm) -----
  readonly priceStep = 10000;
  priceFloor = 0;
  priceCeil = 300000;
  minPrice = 0;
  maxPrice = 300000;
  readonly pricePresets: PricePreset[] = [
    { label: 'Dưới 50K', min: 0, max: 50000 },
    { label: '50K – 100K', min: 50000, max: 100000 },
    { label: '100K – 150K', min: 100000, max: 150000 },
    { label: '150K – 200K', min: 150000, max: 200000 },
    { label: 'Trên 200K', min: 200000, max: Infinity },
  ];

  // ----- Sắp xếp -----
  sortKey: SortKey = 'default';
  readonly sortOptions: { key: SortKey; label: string; icon: string }[] = [
    { key: 'default', label: 'Phổ biến', icon: 'local_fire_department' },
    { key: 'price-asc', label: 'Giá thấp', icon: 'south' },
    { key: 'price-desc', label: 'Giá cao', icon: 'north' },
    { key: 'rating', label: 'Đánh giá', icon: 'star' },
    { key: 'newest', label: 'Mới nhất', icon: 'schedule' },
  ];

  ngOnInit(): void {
    this.caId = this.route.snapshot.paramMap.get('id') || '';
    // Trang thể loại cũ /category/:id → gộp vào trang Sách với thể loại chọn sẵn
    if (this.caId) {
      this.router.navigate(['/shop'], { queryParams: { cat: this.caId }, replaceUrl: true });
      return;
    }
    this.isShop = true;
    // /shop?cat=C01,C02&q=... → đồng bộ bộ lọc theo URL (cả khi URL đổi mà vẫn ở trang này)
    this.route.queryParamMap.subscribe(qp => {
      this.selectedCategories.clear();
      (qp.get('cat') || '').split(',').filter(Boolean).forEach(c => this.selectedCategories.add(c));
      this.searchText = (qp.get('q') || '').trim();
      if (this.allBooks.length) {
        this.buildCategories();
        this.applyFilters();
      }
    });
    this.loadBooks();
  }

  private loadBooks(): void {
    this.loading = true;
    // pageSize lớn để lấy toàn bộ sách của thể loại trong một lần
    this.book.getBookdetailsByCategory(this.caId || '', 1, 1000).subscribe({
      next: (res) => {
        this.allBooks = Array.isArray(res?.data) ? res.data : [];
        this.categoryname = this.isShop ? null : (this.allBooks[0]?.categoryName ?? this.categoryname);
        this.buildCategories();
        this.buildAuthors();
        this.buildPriceBounds();
        this.applyFilters();
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading books:', err);
        this.loading = false;
      },
    });
  }

  // ===== Dữ liệu cho bộ lọc =====
  private buildCategories() {
    const map = new Map<string, CategoryOption>();
    for (const b of this.allBooks) {
      const cur = map.get(b.catergoryID) ?? { id: b.catergoryID, name: b.categoryName || b.catergoryID, count: 0 };
      cur.count++;
      map.set(b.catergoryID, cur);
    }
    this.categories = [...map.values()].sort((a, b) => a.id.localeCompare(b.id));
    // bỏ thể loại chọn sẵn không tồn tại
    [...this.selectedCategories].forEach(id => { if (!map.has(id)) this.selectedCategories.delete(id); });
  }

  private buildAuthors() {
    const map = new Map<string, AuthorOption>();
    for (const b of this.allBooks) {
      const cur = map.get(b.authorId) ?? { id: b.authorId, name: b.authorName || b.authorId, count: 0 };
      cur.count++;
      map.set(b.authorId, cur);
    }
    this.authors = [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'vi'));
  }

  private buildPriceBounds() {
    const prices = this.allBooks.map(b => this.salePrice(b));
    const max = prices.length ? Math.max(...prices) : 300000;
    this.priceFloor = 0;
    this.priceCeil = Math.max(this.priceStep, Math.ceil(max / this.priceStep) * this.priceStep);
    this.minPrice = this.priceFloor;
    this.maxPrice = this.priceCeil;
  }

  get visibleAuthors(): AuthorOption[] {
    return this.showAllAuthors ? this.authors : this.authors.slice(0, this.authorPreview);
  }

  /** Bộ đếm cho mỗi tác giả theo khoảng giá + thể loại hiện tại */
  authorCount(a: AuthorOption): number {
    return this.allBooks.filter(b => b.authorId === a.id && this.inPrice(b) && this.inCategory(b)).length;
  }

  /** Bộ đếm cho mỗi thể loại theo khoảng giá + tác giả hiện tại */
  categoryCount(c: CategoryOption): number {
    return this.allBooks.filter(b => b.catergoryID === c.id && this.inPrice(b) &&
      (this.selectedAuthors.size === 0 || this.selectedAuthors.has(b.authorId))).length;
  }

  toggleCategory(id: string, checked: boolean) {
    checked ? this.selectedCategories.add(id) : this.selectedCategories.delete(id);
    this.applyFilters();
    this.syncUrl();
  }

  clearCategories() {
    this.selectedCategories.clear();
    this.applyFilters();
    this.syncUrl();
  }

  /** Ghi thể loại + từ khoá lên URL (để chia sẻ link / nút Back hoạt động đúng). */
  private syncUrl() {
    const cat = [...this.selectedCategories].join(',');
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { cat: cat || null, q: this.searchText || null },
      replaceUrl: true,
    });
  }

  /** Đang lọc đúng một thể loại → dùng cho breadcrumb / tiêu đề */
  get singleCategory(): string | null {
    return this.selectedCategories.size === 1 ? [...this.selectedCategories][0] : null;
  }

  categoryName(id: string): string {
    return this.categories.find(c => c.id === id)?.name ?? id;
  }

  trackCategory = (_: number, c: CategoryOption) => c.id;

  // ===== Hành động lọc =====
  toggleAuthor(id: string, checked: boolean) {
    checked ? this.selectedAuthors.add(id) : this.selectedAuthors.delete(id);
    this.applyFilters();
  }

  clearAuthors() {
    this.selectedAuthors.clear();
    this.applyFilters();
  }

  onPriceChange() {
    if (this.minPrice > this.maxPrice) [this.minPrice, this.maxPrice] = [this.maxPrice, this.minPrice];
    this.applyFilters();
  }

  applyPreset(p: PricePreset) {
    if (this.isPresetActive(p)) {
      this.resetPrice();
      return;
    }
    this.minPrice = Math.max(this.priceFloor, p.min);
    this.maxPrice = Math.min(this.priceCeil, p.max === Infinity ? this.priceCeil : p.max);
    this.applyFilters();
  }

  isPresetActive(p: PricePreset): boolean {
    const max = p.max === Infinity ? this.priceCeil : Math.min(p.max, this.priceCeil);
    return this.minPrice === Math.max(this.priceFloor, p.min) && this.maxPrice === max && this.isPriceFiltered;
  }

  resetPrice() {
    this.minPrice = this.priceFloor;
    this.maxPrice = this.priceCeil;
    this.applyFilters();
  }

  get isPriceFiltered(): boolean {
    return this.minPrice > this.priceFloor || this.maxPrice < this.priceCeil;
  }

  get hasFilters(): boolean {
    return this.selectedAuthors.size > 0 || this.selectedCategories.size > 0 || this.isPriceFiltered || !!this.searchText;
  }

  clearSearch() {
    this.searchText = '';
    this.applyFilters();
    this.syncUrl();
  }

  clearAll() {
    this.searchText = '';
    this.selectedAuthors.clear();
    this.selectedCategories.clear();
    this.syncUrl();
    this.minPrice = this.priceFloor;
    this.maxPrice = this.priceCeil;
    this.applyFilters();
  }

  setSort(key: SortKey) {
    this.sortKey = key;
    this.applyFilters(false);
  }

  authorName(id: string): string {
    return this.authors.find(a => a.id === id)?.name ?? id;
  }

  // ===== Lõi lọc / sắp xếp / phân trang =====
  private inSearch(b: BookDetailsViewModel): boolean {
    if (!this.searchText) return true;
    const hay = normalizeVi(`${b.title} ${b.authorName} ${b.categoryName}`);
    return normalizeVi(this.searchText).split(/\s+/).every(w => hay.includes(w));
  }

  private inCategory(b: BookDetailsViewModel): boolean {
    return this.selectedCategories.size === 0 || this.selectedCategories.has(b.catergoryID);
  }

  private inPrice(b: BookDetailsViewModel): boolean {
    const p = this.salePrice(b);
    return p >= this.minPrice && p <= this.maxPrice;
  }

  applyFilters(resetPage = true) {
    let list = this.allBooks.filter(b =>
      (this.selectedAuthors.size === 0 || this.selectedAuthors.has(b.authorId)) && this.inPrice(b) && this.inCategory(b) && this.inSearch(b));

    const by = {
      'price-asc': (a: BookDetailsViewModel, b: BookDetailsViewModel) => this.salePrice(a) - this.salePrice(b),
      'price-desc': (a: BookDetailsViewModel, b: BookDetailsViewModel) => this.salePrice(b) - this.salePrice(a),
      'rating': (a: BookDetailsViewModel, b: BookDetailsViewModel) => (b.averageRating || 0) - (a.averageRating || 0),
      'newest': (a: BookDetailsViewModel, b: BookDetailsViewModel) => (b.publishYear || 0) - (a.publishYear || 0),
    } as Record<string, (a: BookDetailsViewModel, b: BookDetailsViewModel) => number>;
    if (by[this.sortKey]) list = [...list].sort(by[this.sortKey]);

    this.filtered = list;
    if (resetPage) this.page = 1;
    const maxPage = Math.max(1, Math.ceil(list.length / this.pageSize));
    if (this.page > maxPage) this.page = maxPage;
    this.slicePage();
  }

  private slicePage() {
    const start = (this.page - 1) * this.pageSize;
    this.booksPagination = this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(newPage: number): void {
    this.page = newPage;
    this.slicePage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ===== Tiện ích =====
  salePrice(b: BookDetailsViewModel): number {
    return Math.round(b.unitPrice * (1 - (b.pricePercent || 0)));
  }

  formatK(v: number): string {
    return v >= 1000 ? `${Math.round(v / 1000)}K` : `${v}`;
  }

  trackAuthor = (_: number, a: AuthorOption) => a.id;
}
