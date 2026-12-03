import { Component, ElementRef, NgZone, OnInit, Renderer2 } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Router } from '@angular/router';
import { SharedataService } from 'src/services/sharedata/sharedata.service';
import { BooksService } from 'src/services/Books/books.service';
import { BookDetailsViewModel } from 'src/interfaces/fullbook';
import { CustomermainService } from 'src/services/customermain/customermain.service';
import { CustomerService } from 'src/services/customer/customer.service';
import { OrdersService } from 'src/services/Orders/orders.service';
import { Order } from 'src/interfaces/Orders';
import { VoucherService } from 'src/services/Voucher/voucher.service';
declare var paypal: any;
import { BillsService } from 'src/services/Bills/bills.service';
import { ActivatedRoute } from '@angular/router';
import { CartsService } from 'src/services/Carts/carts.service';
import { NotifyService } from 'src/services/notify/notify.service';
import { AddressBookService, AddressEntry, fullAddress } from 'src/services/address/address-book.service';
@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css']
})
export class PaymentComponent implements OnInit {
  checkedProductIds: string[] = [];
  productsPrice: { [id: string]: number } = {};
  quantity: { [key: string]: number } = {};
  books: BookDetailsViewModel[] = [];
  idcustomer: string = '';
  address: string = '';
  Orderdata: Order[] = [];
  currentDate = new Date();
  year = this.currentDate.getFullYear();
  month = (this.currentDate.getMonth() + 1).toString().padStart(2, '0');
  day = this.currentDate.getDate().toString().padStart(2, '0');
  hours = this.currentDate.getHours().toString().padStart(2, '0');
  minutes = this.currentDate.getMinutes().toString().padStart(2, '0');
  seconds = this.currentDate.getSeconds().toString().padStart(2, '0');
  totalmoney: number = 0;
  IscheckOrder: boolean = false;
  selectedPaymentMethod: string = 'cash';
  showPaypalButton: boolean = false;
  vouchers: any[] = [];
  voucherid?:string;
  statusPayment?:string;

  // Tỷ giá hối đoái (ví dụ)
  exchangeRate: number = 23000;
  selectedCoupon: string = '';
  discountAmount: number = 0;

  constructor(private addressBook: AddressBookService, public notify: NotifyService, 
    private ren: Renderer2,
    private ele: ElementRef,
    private orderService: OrdersService,
    private customer: CustomerService,
    private customerMain: CustomermainService,
    private router: Router,
    private bookfull: BooksService,
    private voucherService: VoucherService,
    private ngZone: NgZone,// Inject NgZone
    private billservice:BillsService,
    private route:ActivatedRoute,
    private cartService:CartsService
  ) {

    this.route.queryParams.subscribe(params => {
    const sessionKey = params['sessionKey'];

    if (sessionKey) {
      const storedCheckedProductIds = sessionStorage.getItem(`${sessionKey}_checkedProductIds`);
      const storedProductsPrice = sessionStorage.getItem(`${sessionKey}_productsPrice`);
      const storedQuantity = sessionStorage.getItem(`${sessionKey}_quantity`);

      if (storedCheckedProductIds && storedProductsPrice && storedQuantity) {
        this.checkedProductIds = JSON.parse(storedCheckedProductIds) || [];
        this.productsPrice = JSON.parse(storedProductsPrice) || {};
        this.quantity = JSON.parse(storedQuantity) || {};

      } else {
        console.error('Failed to retrieve session data');
      }
    } else {
      console.error('No session key found in query parameters');
    }

    // Tiếp tục xử lý hoặc gọi phương thức để tải dữ liệu nếu cần
    this.loadProduct();
  });

    this.calculateTotalMoney();

    if (this.checkedProductIds.length !== 0) {
      this.displayPaymentSection(true);
      this.getCustomerID();
      this.loadProduct();
    } else {
      this.displayPaymentSection(false);
    }
  }

  ngOnInit() {
    this.renderPaypalButton();
    this.loadVouchers();
  }

  displayPaymentSection(display: boolean) {
    const payment = this.ele.nativeElement.querySelector('#ment');
    if (payment) {
      this.ren.setStyle(payment, 'display', display ? 'block' : 'none');
    }
  }

  getCustomerID() {
    this.idcustomer = this.customer.getClaimValue();
    this.customerMain.CustomersId(this.idcustomer).subscribe({
      next: (res) => {
        // Use NgZone.run to ensure this code runs inside Angular's zone
        this.ngZone.run(() => {
          // Sổ địa chỉ: chọn sẵn địa chỉ mặc định
          this.addresses = this.addressBook.ensureSeeded(res)
            .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
          const def = this.addresses.find(a => a.isDefault) ?? this.addresses[0];
          if (def) this.selectAddress(def);
          else this.address = res.address;
        });
      },
      error: (err) => {
        console.error('Lỗi khi lấy thông tin khách hàng', err);
      },
    });
  }

  loadProduct() {
    const bookObservables = this.checkedProductIds.map(id => this.bookfull.getBookDetailsWithImagesid(id));
    forkJoin(bookObservables).subscribe({
      next: (results) => {
        this.ngZone.run(() => {
          this.books = results;
        });
      },
      error: (err) => {
        console.log('Lỗi khi lấy thông tin sách', err);
      }
    });
  }

  percent1(price: number, per: number): number {
    return price * (1 - per / 100);
  }

  // ----- Sổ địa chỉ -----
  addresses: AddressEntry[] = [];
  selectedAddress: AddressEntry | null = null;
  readonly fullAddress = fullAddress;

  selectAddress(a: AddressEntry) {
    this.selectedAddress = a;
    this.address = fullAddress(a);
  }

  stranUser() {
    // Use NgZone.run to ensure this code runs inside Angular's zone
    this.ngZone.run(() => {
      this.router.navigate(['user'], { queryParams: { tab: 'diaChi' } });
    });
  }

  onPaymentMethodChange(event: any) {
    this.selectedPaymentMethod = event.value;
    this.showPaypalButton = this.selectedPaymentMethod === 'paypal';
    if (this.showPaypalButton) {
      setTimeout(() => {
        this.renderPaypalButton();
      });
    }
  }

  renderPaypalButton() {
    if (document.getElementById('paypal-button')) {
      paypal.Buttons({
        createOrder: (data: any, actions: any) => {
        const amountInUSD = this.calculateTotalAmount() / this.exchangeRate;
          return actions.order.create({
            purchase_units: [{
              amount: {
                currency_code: 'USD',
                value: amountInUSD.toFixed(2) // Ensure 2 decimal places
              }
            }]
          });
        },
        onApprove: async (data: any, actions: any) => {
          try {
            const details = await actions.order.capture();
            this.statusPayment="Paypal"
            this.processOrder();
          } catch (err) {
            console.error('Error during capture:', err);
            this.notify.error('Đã xảy ra lỗi khi xử lý thanh toán. Vui lòng thử lại sau.', { title: 'Thanh toán thất bại' });
          }
        },
        onError: (err: any) => {
          this.notify.error('Thanh toán PayPal không thành công. Vui lòng thử lại sau.', { title: 'Thanh toán thất bại' });
        }
      }).render('#paypal-button');
    }
  }

  processOrder() {
    if (!this.address) {
      this.notify.warning('Bạn chưa có địa chỉ giao hàng. Chọn "Cập nhật lại địa chỉ" để thêm.', { title: 'Thiếu địa chỉ giao hàng' });
      return;
    }

    if (this.checkedProductIds.length === 0) {
      this.notify.warning('Không có sản phẩm nào được chọn.');
      return;
    }
    let ordersProcessed = 0;
    const totalOrders = this.checkedProductIds.length;
    const idbill = this.idcustomer + `${this.hours}${this.minutes}${this.seconds}`;
    const databill = {
      id: idbill,
      userId: null,
      voucherId: this.voucherid,
      BillDate: `${this.year}-${this.month}-${this.day}`,
      // Tổng tiền khách phải trả = tiền sách + phí giao hàng − giảm giá
      totalAmount: this.calculateTotalAmount(),
      paymentStatus: this.statusPayment || 'Chưa Thanh Toán',
      status: 'Chờ Xác Nhận',
      // Thông tin bổ sung (backend hiện chưa lưu, chế độ demo có lưu để hiển thị chi tiết đơn)
      subtotal: this.totalmoney,
      shippingFee: 20000,
      discountAmount: this.discountAmount,
      paymentMethod: this.selectedPaymentMethod === 'paypal' ? 'PayPal' : 'COD',
      receiverName: this.selectedAddress?.receiver ?? null,
      receiverPhone: this.selectedAddress?.phone ?? null,
      shippingAddress: this.address,
    };
    console.log(databill)
    this.billservice.postBill(databill).subscribe({
      next: (res) => {
        for (let i of this.checkedProductIds) {
          const dataOrder = {
            id: i+`${this.hours}${this.minutes}${this.seconds}`,
            customerId: this.idcustomer,
            orderDate: `${this.year}-${this.month}-${this.day}`,
            address: this.address,
            description: `${this.year}-${this.month}-${this.day} ${this.hours}:${this.minutes}:${this.seconds}`,
            unitPrice: this.quantity[i] * this.productsPrice[i],
            quantity: this.quantity[i],
            bookId: i,
            billId:idbill
          };
          this.orderService.postOrder(dataOrder).subscribe({
            next: (res) => {
              const id = i + this.idcustomer;
              this.cartService.deleteCartsById(id).subscribe({
                next: () => {
                  console.log('Đã xóa mục:', );
                },
                error: (err) => {
                  console.error('Lỗi khi xóa mục:', err);
                }
              });
              ordersProcessed++;
              if (ordersProcessed === totalOrders) {
                this.notify.success('Đơn hàng đang chờ shop xác nhận. Bạn có thể theo dõi trong mục Đơn hàng.', { title: 'Đặt hàng thành công' });
                this.ngZone.run(() => {
                  this.resetState();
                  this.router.navigate(['user']);
                });
              }
            },
            error: (err) => {
              console.error('Lỗi khi xử lý đơn hàng', err);
            }
          });
        }
      },
      error: (err) => {
        console.error('Lỗi tạo bill ', err);
      }
    });
  }

  resetState() {
    this.checkedProductIds = [];
    this.productsPrice = {};
    this.quantity = {};
    this.books = [];
    this.totalmoney = 0;
    this.showPaypalButton = false;
    this.selectedPaymentMethod = 'cash';
    this.displayPaymentSection(false);
  }

  calculateTotalMoney() {
    this.totalmoney = this.checkedProductIds.reduce((acc, id) => {
      return acc + (this.productsPrice[id] * (this.quantity[id] || 1));
    }, 0);
  }

  calculateTotalAmount() {
    const shippingFee = 20000;
    const totalPrice = this.totalmoney + shippingFee - this.discountAmount;
    return totalPrice;
  }

  /** Người dùng tự chọn mã → không tự đổi sang "mã tốt nhất" nữa */
  private userPickedVoucher = false;
  bestVoucherId: string | null = null;

  /** Số tiền thực giảm của một mã cho đơn hiện tại */
  discountFor(voucher: any): number {
    return Math.round(Math.min(this.totalmoney * (voucher.percentDiscount / 100), voucher.maxDiscount));
  }

  /** Thanh "còn lại": phần trăm mã còn so với tổng đã phát hành (backend chưa có `issued` → so với 100). */
  remainingPercent(voucher: any): number {
    const total = voucher.issued || Math.max(100, voucher.quantity || 0);
    return Math.max(4, Math.min(100, Math.round((voucher.quantity / total) * 100)));
  }

  isLowStock(voucher: any): boolean {
    const total = voucher.issued || 100;
    return voucher.quantity <= 10 || voucher.quantity / total <= 0.2;
  }

  onPickVoucher(voucher: any) {
    this.userPickedVoucher = true;
    this.updateDiscountAmount(voucher);
  }

  clearVoucher() {
    this.userPickedVoucher = true;
    this.selectedCoupon = '';
    this.voucherid = undefined;
    this.discountAmount = 0;
  }

  /** Sắp xếp mã theo số tiền giảm thực tế (nhiều nhất lên đầu) và chọn sẵn mã tốt nhất. */
  private rankVouchers() {
    this.vouchers = [...this.vouchers].sort((a, b) =>
      this.discountFor(b) - this.discountFor(a) || b.maxDiscount - a.maxDiscount);
    const best = this.vouchers.find(v => this.discountFor(v) > 0);
    this.bestVoucherId = best?.id ?? null;
    if (best && !this.userPickedVoucher) {
      this.selectedCoupon = best.id;
      this.updateDiscountAmount(best);
    }
  }

  updateDiscountAmount(voucher: any) {
    this.voucherid=voucher.id
    this.discountAmount = this.discountFor(voucher);

    // Cập nhật lại tổng tiền sau khi áp dụng mã giảm giá
    this.calculateTotalMoney();
  }

  checkValidVouchers(vouchers: any[]) {
    const currentDate = new Date();
    return vouchers.filter(voucher => {
      const endDate = new Date(voucher.dateEnd);
      return voucher.quantity > 0 && endDate > currentDate;
    });
  }

  loadVouchers() {
    this.voucherService.Vouchers().subscribe((data) => {
      this.vouchers = this.checkValidVouchers(data);
      this.calculateTotalMoney();
      this.rankVouchers();
    });
  }
}
