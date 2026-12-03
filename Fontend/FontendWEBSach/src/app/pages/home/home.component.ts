import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BooksService } from 'src/services/Books/books.service';
import { CategoriesService } from 'src/services/Categories/categories.service';
import { ProductViewService } from 'src/services/ProductView/product-view.service';
import { BookDetailsViewModel } from 'src/interfaces/fullbook';
import { Category } from 'src/interfaces/Category';

interface CategoryStyle { icon: string; color: string; tint: string; }

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, OnDestroy {
  constructor(
    private router: Router,
    private books: BooksService,
    private categoriesService: CategoriesService,
    private reviewsService: ProductViewService,
  ) { }

  pageSize = 10;
  page = 1;
  bookfull: BookDetailsViewModel[] = [];
  booksuggest: BookDetailsViewModel[] = [];
  heroBooks: BookDetailsViewModel[] = [];
  lenghtBook = 0;
  suggestCount = 0;
  suggestPage = 1;
  categories: Category[] = [];
  reviews: any[] = [];
  reviewStart = 0;
  averageRating = 0;
  countdown = { h: '00', m: '00', s: '00' };
  private timer?: ReturnType<typeof setInterval>;

  private readonly categoryStyles: CategoryStyle[] = [
    { icon: 'auto_stories', color: '#b9c43a', tint: '#f6f8dc' },
    { icon: 'trending_up', color: '#e0453a', tint: '#fde9e7' },
    { icon: 'psychology', color: '#8b6cb0', tint: '#f1ecf7' },
    { icon: 'translate', color: '#1fb0b8', tint: '#e2f6f7' },
    { icon: 'public', color: '#d99a2b', tint: '#fbf1df' },
    { icon: 'child_care', color: '#e2719c', tint: '#fceaf1' },
    { icon: 'history_edu', color: '#4f7bd9', tint: '#e8eefb' },
    { icon: 'savings', color: '#2e9e5b', tint: '#e3f4ea' },
  ];

  ngOnInit() {
    this.getProductDetailsoutstanding(this.page, this.pageSize);
    this.getProductsuggest(1);
    this.categoriesService.Categories().subscribe({
      next: (res: any) => this.categories = res || [],
      error: () => this.categories = [],
    });
    this.reviewsService.getAllProductReviews().subscribe({
      next: (res: any) => {
        this.reviews = (res?.data || []).filter((r: any) => r.comment);
        const all = res?.data || [];
        this.averageRating = all.length ? all.reduce((s: number, r: any) => s + Number(r.rating), 0) / all.length : 0;
      },
      error: () => this.reviews = [],
    });
    this.tick();
    this.timer = setInterval(() => this.tick(), 1000);
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  getProductDetailsoutstanding(page: number, pageSize: number): void {
    this.books.getBookoutstanding(page, pageSize).subscribe({
      next: (res) => {
        this.bookfull = res.data;
        this.lenghtBook = res.totalCount;
        if (!this.heroBooks.length) this.heroBooks = res.data.slice(0, 5);
      },
      error: () => { },
    });
  }

  getProductsuggest(page: number): void {
    this.books.getBookHavePreView(page, 10).subscribe({
      next: (res) => {
        this.booksuggest = res.data;
        this.suggestCount = res.totalCount;
      },
      error: () => { },
    });
  }

  onPageChange(newPage: number): void {
    this.page = newPage;
    this.getProductDetailsoutstanding(this.page, this.pageSize);
  }

  onSuggestPageChange(newPage: number): void {
    this.suggestPage = newPage;
    this.getProductsuggest(newPage);
  }

  categoryStyle(index: number): CategoryStyle {
    return this.categoryStyles[index % this.categoryStyles.length];
  }

  navigateToCategory(categoryId: string) {
    this.router.navigate(['shop'], { queryParams: { cat: categoryId } });
  }

  openBook(book: BookDetailsViewModel) {
    this.router.navigate(['product', `${book.title.replace(/\s+/g, '-')}-${book.bookId}`]);
  }

  scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  get visibleReviews() {
    if (!this.reviews.length) return [];
    return [0, 1, 2].map(i => this.reviews[(this.reviewStart + i) % this.reviews.length]).slice(0, Math.min(3, this.reviews.length));
  }

  moveReviews(step: number) {
    if (!this.reviews.length) return;
    this.reviewStart = (this.reviewStart + step + this.reviews.length) % this.reviews.length;
  }

  initials(name: string): string {
    return (name || '?').trim().split(/\s+/).slice(-1)[0].charAt(0).toUpperCase();
  }

  starsOf(rating: number): number[] {
    return [1, 2, 3, 4, 5].map(i => (i <= Math.round(Number(rating)) ? 1 : 0));
  }

  /** Đếm ngược tới hết ngày cho thanh "ưu đãi trong ngày". */
  private tick() {
    const now = new Date();
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    const diff = Math.max(0, end.getTime() - now.getTime());
    const p = (n: number) => n.toString().padStart(2, '0');
    this.countdown = {
      h: p(Math.floor(diff / 3600000)),
      m: p(Math.floor(diff / 60000) % 60),
      s: p(Math.floor(diff / 1000) % 60),
    };
  }
}
