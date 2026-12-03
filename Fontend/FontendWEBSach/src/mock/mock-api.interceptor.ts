import { Injectable } from '@angular/core';
import {
  HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse,
} from '@angular/common/http';
import { Observable, from, of, throwError } from 'rxjs';
import { delay, mergeMap } from 'rxjs/operators';
import { MockDb, createSeed } from './mock-seed';
import { NotifyService } from 'src/services/notify/notify.service';

/**
 * Chế độ demo: chặn mọi request tới https://localhost:7009/api/... và trả về dữ liệu
 * từ một "database" giả lưu trong localStorage. Bám theo các controller của backend QLCHS.
 *
 * - Reset dữ liệu: gọi `resetMockDb()` trong console trình duyệt, hoặc mở trang với `?resetMock`.
 * - Tắt chế độ demo: đặt `useMockApi: false` trong src/app/environments/environment*.ts
 */

const API_PREFIX = 'https://localhost:7009/api/';
const STORAGE_KEY = 'wini-mock-db-v1';
const LATENCY_MS = 150;

class Store {
  db: MockDb;
  constructor() {
    if (location.search.includes('resetMock')) localStorage.removeItem(STORAGE_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    this.db = raw ? JSON.parse(raw) : createSeed();
    // Bảo đảm các tài khoản demo luôn tồn tại (dữ liệu cũ trong localStorage có thể đã bị xóa/sửa)
    const seed = createSeed();
    for (const c of seed.customers) if (!this.db.customers.some(x => x.phone === c.phone)) this.db.customers.push(c);
    for (const u of seed.users) if (!this.db.users.some(x => x.email === u.email)) this.db.users.push(u);
    // Bổ sung hoá đơn / đơn hàng mẫu mới và các trường chi tiết (phí ship, giảm giá, người nhận...) cho dữ liệu cũ
    for (const sb of seed.bills) {
      const cur = this.db.bills.find(x => x.id === sb.id);
      if (!cur) {
        this.db.bills.push(sb);
      } else if (cur.subtotal === undefined) {
        Object.assign(cur, { ...sb, status: cur.status, paymentStatus: cur.paymentStatus, userId: cur.userId });
      }
    }
    // Voucher mới trong seed + trường issued cho dữ liệu cũ
    for (const sv of seed.vouchers) {
      const cur = this.db.vouchers.find(x => x.id === sv.id);
      if (!cur) this.db.vouchers.push(sv);
      else if (cur.issued === undefined) cur.issued = Math.max(sv.issued, cur.quantity ?? 0);
    }
    for (const so of seed.orders) if (!this.db.orders.some(x => x.id === so.id)) this.db.orders.push(so);
    // Bổ sung danh mục mới thêm vào seed (dữ liệu cũ trong trình duyệt chưa có) và chuyển sách mẫu sang đúng danh mục
    for (const c of seed.categories) {
      if (this.db.categories.some(x => x.id === c.id)) continue;
      this.db.categories.push(c);
      for (const d of seed.bookdetails.filter(x => x.categoryId === c.id)) {
        const cur = this.db.bookdetails.find(x => x.bookId === d.bookId);
        if (cur) cur.categoryId = c.id;
      }
    }
    this.save();
    (window as any).resetMockDb = () => {
      localStorage.removeItem(STORAGE_KEY);
      ['access_token', 'stage', 'user_token', 'role'].forEach(k => localStorage.removeItem(k));
      location.reload();
    };
  }
  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
    } catch (e) {
      console.warn('[MockAPI] Không lưu được dữ liệu demo vào localStorage', e);
    }
  }
}

// ---------- helpers ----------
type Result = { status: number; body?: any };
const ok = (body: any = null): Result => ({ status: 200, body });
const noContent = (): Result => ({ status: 204, body: null });
const notFound = (msg: any = null): Result => ({ status: 404, body: msg });
const bad = (msg: any = null): Result => ({ status: 400, body: msg });

const eqi = (a: any, b: any) => String(a ?? '').toLocaleLowerCase('vi') === String(b ?? '').toLocaleLowerCase('vi');
const nowIso = () => {
  const d = new Date();
  const p = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
const toInt = (v: any, def: number) => {
  const n = parseInt(v, 10);
  return isNaN(n) ? def : n;
};
const toNum = (v: any, def: number | null = null) => {
  if (v === null || v === undefined || v === '' || v === 'null' || v === 'undefined') return def;
  const n = Number(v);
  return isNaN(n) ? def : n;
};
const paginate = <T>(arr: T[], page: number, size: number) => arr.slice((page - 1) * size, (page - 1) * size + size);

/** Đọc field từ JSON body hoặc FormData, không phân biệt hoa thường (giống model binding của ASP.NET). */
function field(body: any, name: string): any {
  if (!body) return undefined;
  const lname = name.toLowerCase();
  if (body instanceof FormData) {
    let found: any;
    body.forEach((v, k) => { if (found === undefined && k.toLowerCase() === lname) found = v; });
    return found;
  }
  const key = Object.keys(body).find(k => k.toLowerCase() === lname);
  return key ? body[key] : undefined;
}

/** Thu nhỏ ảnh upload thành data URL để lưu được trong localStorage. */
function fileToDataUrl(file: any, maxSize = 500): Promise<string | null> {
  if (!(file instanceof Blob) || file.size === 0) return Promise.resolve(null);
  return new Promise(resolve => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}

/** Chuẩn hóa SĐT: bỏ ký tự không phải số, +84/84 -> 0. */
function normalizePhone(v: any): string {
  let p = String(v ?? '').replace(/\D/g, '');
  if (p.startsWith('84') && p.length === 11) p = '0' + p.substring(2);
  return p;
}

const b64url =(obj: any) => btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
  .replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const NAME_ID_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier';
const NAME_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name';
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';
function fakeJwt(claims: any) {
  const exp = Math.floor(Date.now() / 1000) + 3600 * 24 * 7;
  return `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({ ...claims, exp, iss: 'https://localhost:7009/' })}.mock-signature`;
}

function nextId(items: any[], prefix: string, digits: number) {
  const max = items
    .map(x => parseInt(String(x.id).substring(prefix.length), 10))
    .filter(n => !isNaN(n))
    .reduce((a, b) => Math.max(a, b), 0);
  return prefix + (max + 1).toString().padStart(digits, '0');
}

@Injectable()
export class MockApiInterceptor implements HttpInterceptor {
  private store = new Store();
  constructor(private notify: NotifyService) { }
  private get db() { return this.store.db; }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!req.url.startsWith(API_PREFIX)) return next.handle(req);

    const [pathPart, queryPart = ''] = req.url.substring(API_PREFIX.length).split('?');
    const segs = pathPart.split('/').filter(s => s !== '').map(s => decodeURIComponent(s));
    const query = new URLSearchParams(queryPart);
    req.params.keys().forEach(k => query.set(k, req.params.get(k)!));

    return from(Promise.resolve(this.route(req.method, segs, query, req.body))).pipe(
      delay(LATENCY_MS),
      mergeMap(res => {
        const body = res.body === undefined ? null : JSON.parse(JSON.stringify(res.body));
        if (res.status >= 400) {
          console.warn(`[MockAPI] ${req.method} ${req.url} -> ${res.status}`, body);
          return throwError(() => new HttpErrorResponse({ status: res.status, error: body, url: req.url, statusText: 'Mock Error' }));
        }
        return of(new HttpResponse({ status: res.status, body, url: req.url }));
      }),
    );
  }

  // ---------- view models (giống DTO trả về từ backend) ----------
  private avgRating(bookId: string) {
    const rs = this.db.reviews.filter(r => r.bookId === bookId);
    return rs.length ? rs.reduce((s, r) => s + r.rating, 0) / rs.length : 0;
  }

  private bookView(book: any) {
    const d = this.db.bookdetails.find(x => x.bookId === book.id) || {};
    const img = this.db.bookimgs.find(x => x.bookId === book.id) || {};
    const author = this.db.authors.find(a => a.id === book.authorId);
    const supplier = this.db.suppliers.find(s => s.id === book.supplierId);
    const cat = this.db.categories.find(c => c.id === d.categoryId);
    return {
      bookId: book.id, title: book.title,
      authorName: author?.name ?? null, authorId: book.authorId,
      supplierName: supplier?.name ?? null, supplierid: book.supplierId,
      unitPrice: book.unitPrice, pricePercent: book.pricePercent, publishYear: book.publishYear,
      available: book.available, quantity: book.quantity,
      catergoryID: d.categoryId ?? null, categoryName: cat?.name ?? null,
      dimensions: d.dimensions ?? null, pages: d.pages ?? null, description: d.description ?? null,
      image0: img.image0 ?? null, image1: img.image1 ?? null, image2: img.image2 ?? null, image3: img.image3 ?? null,
      averageRating: this.avgRating(book.id),
    };
  }

  private bookEntity(book: any) {
    return {
      ...book, author: null, supplier: null, bookdetail: null, bookimg: null,
      carts: [], orders: [], productReviews: [],
    };
  }

  // ---------- router ----------
  private async route(method: string, s: string[], q: URLSearchParams, body: any): Promise<Result> {
    const ctrl = (s[0] || '').toLowerCase();
    switch (ctrl) {
      case 'books': return this.books(method, s, q, body);
      case 'bookdetails': return this.bookdetails(method, s, body);
      case 'bookimgs': return this.bookimgs(method, s, body);
      case 'authors': return this.authors(method, s, body);
      case 'categories': return this.simpleCrud(this.db.categories, 'id', method, s, body);
      case 'suppliers': return this.simpleCrud(this.db.suppliers, 'id', method, s, body);
      case 'vouchers': return this.simpleCrud(this.db.vouchers, 'id', method, s, body);
      case 'carts': return this.carts(method, s, body);
      case 'customers': return this.customers(method, s, body);
      case 'login': return this.login(method, s, body);
      case 'users': return this.users(method, s, body);
      case 'bills': return this.bills(method, s, body);
      case 'orders': return this.orders(method, s, q, body);
      case 'productreviews': return this.reviews(method, s, q, body);
      case 'imageupload': return ok({ message: 'Upload thành công (demo)' });
    }
    return notFound({ message: `[MockAPI] Không có endpoint ${method} /api/${s.join('/')}` });
  }

  private simpleCrud(list: any[], key: string, method: string, s: string[], body: any): Result {
    const id = s[1];
    if (method === 'GET' && !id) return ok(list);
    if (method === 'GET') { const it = list.find(x => x[key] === id); return it ? ok(it) : notFound(); }
    if (method === 'POST') {
      const item = { ...body };
      if (!item[key]) item[key] = nextId(list, (s[0][0] || 'X').toUpperCase(), 3);
      if (list.some(x => x[key] === item[key])) return { status: 409, body: { message: 'Mã đã tồn tại' } };
      list.push(item); this.store.save(); return { status: 201, body: item };
    }
    if (method === 'PUT') {
      const idx = list.findIndex(x => x[key] === id);
      if (idx < 0) return notFound();
      list[idx] = { ...list[idx], ...body, [key]: id }; this.store.save(); return noContent();
    }
    if (method === 'DELETE') {
      const idx = list.findIndex(x => x[key] === id);
      if (idx < 0) return notFound();
      list.splice(idx, 1); this.store.save(); return noContent();
    }
    return bad();
  }

  // ----- Books -----
  private async books(method: string, s: string[], q: URLSearchParams, body: any): Promise<Result> {
    const db = this.db;
    if (method === 'GET') {
      if (s[1] === 'count') return ok(db.books.length);
      if (s[1] === 'details' && s[2] === 'images') {
        if (s[3]) { const b = db.books.find(x => x.id === s[3]); return b ? ok(this.bookView(b)) : notFound(); }
        return ok(db.books.map(b => this.bookView(b)));
      }
      if (s[1] === 'details' && s[2] === 'books') {
        const cat = q.get('categoryId');
        const catId = cat && cat !== 'null' && cat !== 'undefined' ? cat : '';
        const all = db.books.map(b => this.bookView(b)).filter(v => !catId || v.catergoryID === catId);
        const page = toInt(q.get('page'), 1); const size = toInt(q.get('pageSize'), 8);
        return ok({ totalCount: all.length, data: paginate(all, page, size) });
      }
      if (s[1]) { const b = db.books.find(x => x.id === s[1]); return b ? ok(this.bookEntity(b)) : notFound(); }
      return ok(db.books.map(b => this.bookEntity(b)));
    }
    if (method === 'POST' || method === 'PUT') {
      const isNew = method === 'POST';
      const id = isNew ? nextId(db.books, 'B', 4) : (field(body, 'bookId') || field(body, 'id'));
      let book = db.books.find(x => x.id === id);
      if (!isNew && !book) return notFound('Book not found.');
      if (isNew) { book = { id }; db.books.push(book); }
      book.title = field(body, 'title') ?? book.title;
      book.authorId = field(body, 'authorId') || book.authorId;
      book.supplierId = field(body, 'supplierId') || book.supplierId;
      book.unitPrice = toNum(field(body, 'unitPrice'), book.unitPrice ?? 0);
      book.pricePercent = toNum(field(body, 'pricePercent'), book.pricePercent ?? 0);
      book.publishYear = toNum(field(body, 'publishYear'), book.publishYear ?? 0);
      const avail = field(body, 'available');
      book.available = avail === undefined ? (book.available ?? true) : String(avail) === 'true';
      book.quantity = toNum(field(body, 'quantity'), book.quantity ?? 0);

      let d = db.bookdetails.find(x => x.bookId === id);
      if (!d) { d = { bookId: id }; db.bookdetails.push(d); }
      d.categoryId = field(body, 'catergoryID') || d.categoryId;
      d.dimensions = field(body, 'dimensions') || d.dimensions || null;
      d.pages = toNum(field(body, 'pages'), d.pages ?? 0);
      d.description = field(body, 'description') || d.description || null;

      let img = db.bookimgs.find(x => x.bookId === id);
      if (!img) { img = { bookId: id }; db.bookimgs.push(img); }
      for (let i = 0; i < 4; i++) {
        const data = await fileToDataUrl(field(body, `image${i}`));
        if (data) img[`image${i}`] = data;
        else if (img[`image${i}`] === undefined) img[`image${i}`] = null;
      }
      this.store.save();
      return isNew ? { status: 201, body: this.bookEntity(book) } : noContent();
    }
    if (method === 'DELETE') {
      const id = s[1];
      if (!db.books.some(b => b.id === id)) return notFound();
      db.books = db.books.filter(b => b.id !== id);
      db.bookdetails = db.bookdetails.filter(b => b.bookId !== id);
      db.bookimgs = db.bookimgs.filter(b => b.bookId !== id);
      db.carts = db.carts.filter(c => c.bookId !== id);
      db.reviews = db.reviews.filter(r => r.bookId !== id);
      this.store.save(); return noContent();
    }
    return bad();
  }

  private bookdetails(method: string, s: string[], body: any): Result {
    if (method === 'GET' && s[1] === 'ByCategory') {
      return ok(this.db.bookdetails.filter(d => d.categoryId === s[2]));
    }
    return this.simpleCrud(this.db.bookdetails, 'bookId', method, s, body);
  }

  private bookimgs(method: string, s: string[], body: any): Result {
    return this.simpleCrud(this.db.bookimgs, 'bookId', method, s, body);
  }

  // ----- Authors -----
  private async authors(method: string, s: string[], body: any): Promise<Result> {
    if (method === 'POST') {
      const author = {
        id: nextId(this.db.authors, 'A', 3),
        name: field(body, 'name') || '',
        description: field(body, 'description') || '',
        image: (await fileToDataUrl(field(body, 'image'), 300)) || 'assets/mock/authors/AnDanh.jpg',
      };
      this.db.authors.push(author); this.store.save();
      return { status: 201, body: author };
    }
    return this.simpleCrud(this.db.authors, 'id', method, s, body);
  }

  // ----- Carts -----
  private carts(method: string, s: string[], body: any): Result {
    if (method === 'GET' && s[2] === 'Customer') {
      const list = this.db.carts.filter(c => c.customerId === s[1]);
      return list.length ? ok(list) : notFound(`No orders found for customer with ID ${s[1]}.`);
    }
    if (method === 'POST') {
      const cart = { id: field(body, 'id'), bookId: field(body, 'bookId'), customerId: field(body, 'customerId') };
      if (this.db.carts.some(c => c.id === cart.id)) return { status: 409, body: null };
      this.db.carts.push(cart); this.store.save();
      return { status: 201, body: cart };
    }
    return this.simpleCrud(this.db.carts, 'id', method, s, body);
  }

  // ----- Customers -----
  private customers(method: string, s: string[], body: any): Result {
    const db = this.db;
    if (method === 'GET' && s[1]) {
      const m = /^GetCustomer(Id|Phone)(.*)$/.exec(s[1]);
      if (m) {
        const key = m[2];
        const c = db.customers.find(x => x.id === key || x.phone === key);
        return c ? ok(c) : notFound();
      }
    }
    if (method === 'POST') {
      const c = { activated: true, photo: null, ...body };
      if (!c.id) c.id = c.phone || nextId(db.customers, 'KH', 3);
      if (db.customers.some(x => x.id === c.id)) return { status: 409, body: null };
      db.customers.push(c); this.store.save(); return { status: 201, body: c };
    }
    if (method === 'PUT' && s[1]) {
      const idx = db.customers.findIndex(x => x.id === s[1]);
      if (idx < 0) return notFound();
      if (body instanceof FormData) return noContent();
      db.customers[idx] = { ...db.customers[idx], ...body, id: s[1] };
      this.store.save(); return noContent();
    }
    return this.simpleCrud(db.customers, 'id', method, s, body);
  }

  // ----- Login (khách hàng) -----
  private login(method: string, s: string[], body: any): Result {
    const db = this.db;
    const action = (s[1] || '').toLowerCase();
    if (action === 'signup' && method === 'POST') {
      const phone = field(body, 'phone');
      if (!phone || db.customers.some(c => c.phone === phone || c.id === (field(body, 'id') || phone))) {
        return { status: 409, body: { message: 'Số điện thoại đã được đăng ký' } };
      }
      db.customers.push({
        id: field(body, 'id') || phone, fullName: field(body, 'fullName') || '', photo: null, activated: true,
        password: field(body, 'password'), email: field(body, 'email') || null, gender: null,
        address: null, birthday: null, phone,
      });
      this.store.save();
      return ok({ statusCode: 200, message: 'Sign Up Successfully' });
    }
    if (action === 'signin' && method === 'POST') {
      const phone = normalizePhone(s[2] ?? field(body, 'phone'));
      const password = String(s[3] ?? field(body, 'password') ?? '').trim();
      const user = db.customers.find(c => normalizePhone(c.phone) === phone || normalizePhone(c.id) === phone);
      // Tài khoản mẫu luôn nhận mật khẩu gốc, kể cả khi đã bị đổi trong lúc demo
      const seedPass = createSeed().customers.find(c => c.phone === user?.phone)?.password;
      if (!user || (user.password !== password && seedPass !== password)) {
        console.warn('[MockAPI] Đăng nhập khách hàng thất bại cho SĐT', phone, '- tài khoản demo: 0912345678 / 12345678');
        return { status: 401, body: { message: 'Invalid phone number or password' } };
      }
      return ok({
        statusCode: 200, message: 'Logged In Successfully',
        token: fakeJwt({ [NAME_CLAIM]: user.id, [NAME_ID_CLAIM]: user.id, aud: 'phone' }),
      });
    }
    if (action === 'update' && method === 'PUT') {
      const c = db.customers.find(x => x.id === s[2]);
      if (!c) return notFound();
      c.password = field(body, 'password'); this.store.save();
      return ok({ statusCode: 200, message: 'Customer Updated Successfully' });
    }
    if (action === 'updatepassword' && method === 'PUT') {
      const c = db.customers.find(x => x.phone === s[2]);
      if (!c) return notFound();
      c.password = s[3]; this.store.save();
      return ok({ statusCode: 200, message: 'Password Updated Successfully' });
    }
    if (action === 'verifypassword' && method === 'GET') {
      const c = db.customers.find(x => x.phone === s[2]);
      if (!c) return notFound({ message: 'User not found!' });
      return c.password === s[3] ? ok({ message: 'Password is correct!' }) : bad({ message: 'Incorrect password!' });
    }
    return bad();
  }

  // ----- Users (quản trị) -----
  private users(method: string, s: string[], body: any): Result {
    const db = this.db;
    const action = s[1];
    if (method === 'POST' && action === 'send') {
      console.info('[MockAPI] (demo) Email không được gửi thật:', body);
      return ok({ status: 'Email sent successfully' });
    }
    if (method === 'POST' && action === 'sendOtp') {
      const email = field(body, 'toEmail');
      if (!db.users.some(u => u.email === email)) return notFound({ status: 'Not found', message: 'Email không tồn tại trong hệ thống quản trị.' });
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      db.otps = db.otps.filter(o => o.email !== email);
      db.otps.push({ email, otpcode: code, expiresAt: Date.now() + 5 * 60 * 1000 });
      this.store.save();
      setTimeout(() => this.notify.info(`Mã OTP gửi tới ${email} là ${code}.`, { title: 'Mã OTP (chế độ demo)' }), 300);
      return ok({ status: 'Email sent successfully', demoOtp: code });
    }
    if (method === 'POST' && action === 'verify') {
      const otp = db.otps.find(o => o.email === field(body, 'email'));
      if (!otp || otp.expiresAt < Date.now() || otp.otpcode !== field(body, 'otp')) {
        return bad({ status: 'Invalid OTP', message: 'The OTP code is invalid or has expired.' });
      }
      return ok({ status: 'OTP verified successfully' });
    }
    if (method === 'POST' && action === 'signin') {
      const user = db.users.find(u => u.email === s[2]);
      if (!user || user.password !== s[3]) return { status: 401, body: { message: 'Invalid phone number or password' } };
      return ok({
        statusCode: 200, message: 'Logged In Successfully', role: user.role,
        token: fakeJwt({ [NAME_CLAIM]: user.id, [NAME_ID_CLAIM]: user.id, [ROLE_CLAIM]: user.role, aud: 'email' }),
      });
    }
    if (method === 'PUT' && action === 'updatePassword') {
      const u = db.users.find(x => x.email === field(body, 'email'));
      if (!u) return notFound({ message: 'User not found.' });
      u.password = field(body, 'newPassword'); this.store.save();
      return ok({ statusCode: 200, message: 'Password updated successfully.' });
    }
    if (method === 'POST' && !action) {
      const u = { ...body };
      if (!u.id) u.id = nextId(db.users, 'U', 3);
      db.users.push(u); this.store.save();
      return ok({ statusCode: 200, message: 'Sign Up User Successfully' });
    }
    return this.simpleCrud(db.users, 'id', method, s, body);
  }

  // ----- Bills -----
  private billsJoined() {
    const db = this.db;
    return db.bills.map(b => {
      const orders = db.orders.filter(o => o.billId === b.id);
      const customer = orders.length ? db.customers.find(c => c.id === orders[0].customerId) : null;
      return { bill: b, orders, customer };
    }).filter(x => x.orders.length && x.customer);
  }

  private billSummary(x: any) {
    const dates = x.orders.map((o: any) => o.orderDate).filter(Boolean).sort();
    return {
      id: x.bill.id, userId: x.bill.userId, voucherId: x.bill.voucherId,
      customerName: x.customer.fullName, orderDate: dates[0] ?? null,
      totalAmount: x.bill.totalAmount, paymentStatus: x.bill.paymentStatus, status: x.bill.status,
    };
  }

  private bills(method: string, s: string[], body: any): Result {
    const db = this.db;
    if (method === 'GET') {
      if (s[1] === 'orderNotSuccess') {
        return ok(this.billsJoined()
          .filter(x => eqi(x.bill.paymentStatus, 'Chưa Thanh Toán') || !eqi(x.bill.status, 'Đã Giao'))
          .map(x => this.billSummary(x)));
      }
      if (s[1] === 'orderSuccess') {
        return ok(this.billsJoined()
          .filter(x => ['Đã Thanh Toán', 'Vnpay', 'Paypal'].some(p => eqi(x.bill.paymentStatus, p)) && eqi(x.bill.status, 'Đã Giao'))
          .map(x => this.billSummary(x)));
      }
      if (s[1] === 'customer' && s[3] === 'status') {
        const list = this.billsJoined()
          .filter(x => x.customer.id === s[2] && eqi(x.bill.status, s[4]))
          .sort((a, b) => String(b.bill.billDate).localeCompare(String(a.bill.billDate)))
          .map(x => ({
            id: x.bill.id, userId: x.bill.userId, customerName: x.customer.fullName,
            phoneNumber: x.customer.phone, address: x.bill.shippingAddress || x.orders[0]?.address || x.customer.address,
            billDate: x.bill.billDate,
            totalAmount: x.bill.totalAmount, paymentStatus: x.bill.paymentStatus, status: x.bill.status,
            voucherId: x.bill.voucherId ?? null,
            subtotal: x.bill.subtotal ?? x.orders.reduce((t: number, o: any) => t + (o.unitPrice || 0), 0),
            shippingFee: x.bill.shippingFee ?? null, discountAmount: x.bill.discountAmount ?? null,
            paymentMethod: x.bill.paymentMethod ?? null,
            receiverName: x.bill.receiverName || x.customer.fullName, receiverPhone: x.bill.receiverPhone || x.customer.phone,
            note: x.bill.note ?? null, cancelReason: x.bill.cancelReason ?? null,
            orderDetails: x.orders.map((o: any) => ({
              ...o, bookImage: db.bookimgs.find(i => i.bookId === o.bookId)?.image0 ?? null,
              title: db.books.find(b => b.id === o.bookId)?.title ?? null,
            })),
          }));
        return list.length ? ok(list) : notFound({ message: 'No bills found for the specified customer and status' });
      }
      if (s[1] === 'withorderbill') {
        const x = this.billsJoined().find(j => j.bill.id === s[2]);
        if (!x) return ok([]);
        const staff = db.users.find(u => u.id === x.bill.userId);
        return ok(x.orders.map((o: any) => ({
          id: x.bill.id, userId: x.bill.userId, nameUser: staff?.fullName ?? null, voucherId: x.bill.voucherId,
          billDate: x.bill.billDate, totalAmount: x.bill.totalAmount, paymentStatus: x.bill.paymentStatus,
          status: x.bill.status, customerId: x.customer.id, nameCustomer: x.customer.fullName,
          phoneNumber: x.customer.phone, orderDate: o.orderDate, address: o.address, description: o.description,
          unitPrice: o.unitPrice, quantity: o.quantity, bookId: o.bookId,
          nameBook: db.books.find(b => b.id === o.bookId)?.title ?? null,
        })));
      }
    }
    if (method === 'PUT' && s[1] === 'update') {
      const b = db.bills.find(x => x.id === s[2]);
      if (!b) return notFound({ message: 'Bill not found' });
      b.paymentStatus = s[3]; this.store.save(); return noContent();
    }
    if (method === 'PUT' && s.length === 3) {
      const b = db.bills.find(x => x.id === s[1]);
      if (!b) return notFound();
      b.status = s[2];
      if (eqi(s[2], 'Hủy Đơn') && !b.cancelReason) {
        b.cancelReason = this.currentStaffId() ? 'Cửa hàng đã huỷ đơn.' : 'Khách hàng đã huỷ đơn.';
      }
      if (!b.userId) b.userId = this.currentStaffId();
      this.store.save(); return noContent();
    }
    if (method === 'POST') {
      const bill = {
        id: field(body, 'id'), userId: field(body, 'userId') ?? null, voucherId: field(body, 'voucherId') ?? null,
        billDate: nowIso(), totalAmount: toNum(field(body, 'totalAmount'), 0),
        paymentStatus: field(body, 'paymentStatus') ?? 'Chưa Thanh Toán', status: field(body, 'status') ?? 'Chờ Xác Nhận',
        // các trường chi tiết (backend thật chưa có cột tương ứng)
        subtotal: toNum(field(body, 'subtotal')), shippingFee: toNum(field(body, 'shippingFee')),
        discountAmount: toNum(field(body, 'discountAmount'), 0), paymentMethod: field(body, 'paymentMethod') ?? null,
        receiverName: field(body, 'receiverName') ?? null, receiverPhone: field(body, 'receiverPhone') ?? null,
        shippingAddress: field(body, 'shippingAddress') ?? null, note: field(body, 'note') ?? null, cancelReason: null,
      };
      if (bill.voucherId) {
        const v = db.vouchers.find(x => x.id === bill.voucherId);
        if (v && v.quantity > 0) v.quantity -= 1;
      }
      db.bills.push(bill); this.store.save();
      return { status: 201, body: bill };
    }
    return this.simpleCrud(db.bills, 'id', method, s, body);
  }

  private currentStaffId(): string | null {
    try {
      const token = localStorage.getItem('user_token');
      if (!token) return null;
      const payload = JSON.parse(decodeURIComponent(escape(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))));
      return payload[NAME_ID_CLAIM] ?? null;
    } catch { return null; }
  }

  // ----- Orders -----
  private orders(method: string, s: string[], q: URLSearchParams, body: any): Result {
    const db = this.db;
    if (method === 'GET' && s[1] === 'History') {
      const statusCode: Record<string, number> = { 'chờ xác nhận': 0, 'đã xác nhận': 1, 'đang giao': 2, 'đã giao': 3, 'hủy đơn': 4 };
      const list = this.billsJoined().filter(x => x.customer.id === s[2]).map(x => ({
        status: statusCode[String(x.bill.status).toLocaleLowerCase('vi')] ?? 0,
        description: x.bill.billDate,
        image0: x.orders.map((o: any) => db.bookimgs.find(i => i.bookId === o.bookId)?.image0 ?? ''),
        title: x.orders.map((o: any) => db.books.find(b => b.id === o.bookId)?.title ?? ''),
        price: x.orders.map((o: any) => o.quantity ? o.unitPrice / o.quantity : o.unitPrice),
        quantity: x.orders.map((o: any) => o.quantity),
        bookIds: x.orders.map((o: any) => o.bookId),
      }));
      return ok(list);
    }
    if (method === 'GET' && s[1] === 'revenue') {
      const rows = db.orders
        .filter(o => eqi(db.bills.find(b => b.id === o.billId)?.status, 'Đã Giao'))
        .map(o => ({
          billId: o.billId, bookId: o.bookId, bookName: db.books.find(b => b.id === o.bookId)?.title ?? o.bookId,
          quantity: o.quantity, unitPrice: o.unitPrice, orderDate: o.orderDate,
        }));
      return ok(rows);
    }
    if (method === 'GET' && !s[1]) return ok(db.orders);
    if (method === 'PUT' && s[1] === 'update-status') return noContent();
    if (method === 'POST') {
      const o = {
        id: field(body, 'id'), customerId: field(body, 'customerId'), orderDate: nowIso(),
        address: field(body, 'address') ?? null, description: field(body, 'description') ?? null,
        unitPrice: toNum(field(body, 'unitPrice'), 0), quantity: toNum(field(body, 'quantity'), 1),
        bookId: field(body, 'bookId'), billId: field(body, 'billId'),
      };
      const book = db.books.find(b => b.id === o.bookId);
      if (book && book.quantity != null) book.quantity = Math.max(0, book.quantity - (o.quantity || 0));
      db.orders.push(o); this.store.save();
      return { status: 201, body: o };
    }
    return this.simpleCrud(db.orders, 'id', method, s, body);
  }

  // ----- ProductReviews -----
  private reviews(method: string, s: string[], q: URLSearchParams, body: any): Result {
    const db = this.db;
    const views = () => db.books
      .map(b => this.bookView(b))
      .sort((a, b) => b.averageRating - a.averageRating);
    if (method === 'GET') {
      if (!s[1]) {
        const all = db.reviews
          .slice().sort((a, b) => String(b.ngayCommemt).localeCompare(String(a.ngayCommemt)))
          .map(r => ({
            id: r.id, customerId: r.customerId, bookId: r.bookId,
            customerName: db.customers.find(c => c.id === r.customerId)?.fullName ?? null,
            bookTitle: db.books.find(b => b.id === r.bookId)?.title ?? null,
            rating: r.rating, comment: r.comment, ngayComment: r.ngayCommemt,
          }));
        const page = toNum(q.get('page')); const size = toNum(q.get('pageSize'));
        return ok({ totalCount: all.length, data: page && size ? paginate(all, page, size) : all });
      }
      if (s[1] === 'outstanding') {
        const all = views().filter(v => v.averageRating === 5);
        return ok({ totalCount: all.length, data: paginate(all, toInt(q.get('page'), 1), toInt(q.get('pageSize'), 1)) });
      }
      if (s[1] === 'GetBookReview') {
        const all = views();
        return ok({ totalCount: all.length, data: paginate(all, toInt(q.get('page'), 1), toInt(q.get('pageSize'), 10)) });
      }
      if (s[1] === 'books') {
        if (s[2] === 'averag') {
          const rs = db.reviews.filter(r => r.bookId === s[3]);
          return rs.length ? ok(this.avgRating(s[3])) : notFound(`No product reviews found for BookId: ${s[3]}`);
        }
        const rs = db.reviews.filter(r => r.bookId === s[2]);
        if (!rs.length) return notFound(`No product reviews found for BookId: ${s[2]}`);
        if (s[3] === 'ratings') {
          const counts: Record<number, number> = {};
          rs.forEach(r => counts[r.rating] = (counts[r.rating] || 0) + 1);
          return ok(Object.keys(counts).map(Number).sort().map(k => ({ rating: k, count: counts[k] })));
        }
        return ok(rs.map(r => ({
          id: r.id, rating: r.rating, comment: r.comment, ngayCommemt: r.ngayCommemt, customerId: r.customerId,
          customerName: db.customers.find(c => c.id === r.customerId)?.fullName ?? null, bookId: r.bookId,
        })));
      }
    }
    if (method === 'POST') {
      const cid = field(body, 'customerId');
      const bid = field(body, 'bookId');
      // Chỉ khách đã nhận sách (đơn "Đã Giao" có cuốn này) mới được đánh giá
      const delivered = db.bills.some(b => eqi(b.status, 'Đã Giao') &&
        db.orders.some(o => o.billId === b.id && o.customerId === cid && o.bookId === bid));
      if (!delivered) return { status: 403, body: { message: 'Bạn chỉ có thể đánh giá sách trong đơn hàng đã hoàn thành.' } };
      if (db.reviews.some(r => r.customerId === cid && r.bookId === bid)) {
        return { status: 409, body: { message: 'Bạn đã đánh giá cuốn sách này. Hãy dùng nút Sửa để cập nhật.' } };
      }
      const r = {
        id: (crypto as any).randomUUID ? (crypto as any).randomUUID() : 'RV' + Date.now(),
        customerId: field(body, 'customerId'), bookId: field(body, 'bookId'),
        rating: toInt(field(body, 'rating'), 5), comment: field(body, 'comment') ?? null,
        ngayCommemt: field(body, 'ngayCommemt') ?? nowIso(),
      };
      db.reviews.push(r); this.store.save();
      return { status: 201, body: r };
    }
    if (method === 'PUT' && s[1]) {
      const cur = db.reviews.find(r => r.id === s[1]);
      if (!cur) return notFound();
      if (cur.customerId !== field(body, 'customerId')) {
        return { status: 403, body: { message: 'Bạn chỉ có thể sửa đánh giá của chính mình.' } };
      }
      cur.rating = toInt(field(body, 'rating'), cur.rating);
      cur.comment = field(body, 'comment') ?? cur.comment;
      cur.ngayCommemt = field(body, 'ngayCommemt') ?? nowIso();
      this.store.save();
      return noContent();
    }
    return this.simpleCrud(db.reviews, 'id', method, s, body);
  }
}
