import { Component } from '@angular/core';
import { CustomerService } from 'src/services/customer/customer.service';
import { CustomermainService } from 'src/services/customermain/customermain.service';
import { Customer } from 'src/interfaces/Customer';
import { ActivatedRoute, Router } from '@angular/router';
import { OrdersService } from 'src/services/Orders/orders.service';
import {ShoppingCartItem} from 'src/interfaces/Orders';
import { CloudConfig, Cloudinary, CloudinaryImage, URLConfig } from '@cloudinary/url-gen';
import { fill } from '@cloudinary/url-gen/actions/resize';
import { UploadService } from 'src/services/Users/upload.service';
import { BillsService } from 'src/services/Bills/bills.service';
import { ProductViewService } from 'src/services/ProductView/product-view.service';
import { NotifyService } from 'src/services/notify/notify.service';
import { avatarUrl } from 'src/services/avatar';
import { AddressBookService, AddressEntry, AddressLabel, fullAddress } from 'src/services/address/address-book.service';
@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css'],
})
export class UserComponent {
  Dataupdatepassword: any = {};
  currentPage: string = 'hoSo';
  getCustomer:Customer| null = null;
  idcustomer:string='';
  gender: string = '';
  phone:string='';
  photo!:string;
  address:string='';
  blameaddress:any={};
  selectedDate: Date = new Date();
  shopingCart:ShoppingCartItem[]=[]
  totalcart:number=0;

  active = 1;
  // Các trạng thái đơn hàng (khớp với giá trị admin dùng)
  orderTabs = [
    { status: 'Chờ Xác Nhận', label: 'Chờ xác nhận' },
    { status: 'Đã Xác Nhận', label: 'Đã xác nhận' },
    { status: 'Đang Giao', label: 'Đang giao' },
    { status: 'Đã Giao', label: 'Hoàn thành' },
    { status: 'Hủy Đơn', label: 'Đã huỷ' },
  ];
  activeOrderTab = 'Chờ Xác Nhận';
  /** URL ảnh đại diện (null → hiện icon người mặc định) */
  get avatar(): string | null { return avatarUrl(this.getCustomer?.photo, 200); }
  avatarBroken = false;
  showPage(pageName: string) {
    if(pageName==='donHang')
    {
      this.activeOrderTab = 'Chờ Xác Nhận';
      this.StatusBill('Chờ Xác Nhận')
    }
    this.currentPage = pageName;
  }
  selectedMenuItem: string = 'hoSo';
  selectMenuItem(itemName: string) {
    this.selectedMenuItem = itemName;
  }
  constructor(public notify: NotifyService, private customer: CustomerService, private customerMain:CustomermainService,
    private router: Router,
    private ordersservice: OrdersService,
     private upload: UploadService,private billService:BillsService,
     private addressBook: AddressBookService, private route: ActivatedRoute,
     private reviewsService: ProductViewService) {
    const savedImageSrc = localStorage.getItem('userImageSrc');
    if (savedImageSrc) {
      this.userImageSrc = savedImageSrc;
    }
    this.getCustomerID()
    this.CartShoping()
    // /user?tab=diaChi | donHang | doiMatKhau → mở sẵn mục tương ứng
    const tab = this.route.snapshot.queryParamMap.get('tab');
    if (tab && ['hoSo', 'diaChi', 'doiMatKhau', 'donHang'].includes(tab)) {
      this.selectMenuItem(tab);
      this.showPage(tab);
      // /user?tab=donHang&status=Đã Giao → mở sẵn tab trạng thái tương ứng
      const st = this.route.snapshot.queryParamMap.get('status');
      if (tab === 'donHang' && st && this.orderTabs.some(t => t.status === st)) {
        this.activeOrderTab = st;
        this.StatusBill(st);
      }
    }
  }

  // ================= Sổ địa chỉ =================
  addresses: AddressEntry[] = [];
  editingAddress: AddressEntry | null = null;
  isNewAddress = false;
  readonly addressLabels: AddressLabel[] = ['Nhà riêng', 'Văn phòng', 'Khác'];
  readonly fullAddress = fullAddress;

  private loadAddresses() {
    if (!this.getCustomer) return;
    this.addresses = this.addressBook.ensureSeeded(this.getCustomer as any);
    this.sortAddresses();
  }

  private sortAddresses() {
    this.addresses = [...this.addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
  }

  startAddAddress() {
    this.isNewAddress = true;
    this.editingAddress = {
      id: this.addressBook.newId(),
      receiver: this.getCustomer?.fullName || '',
      phone: this.getCustomer?.phone || '',
      province: '', district: '', ward: '', street: '',
      label: 'Nhà riêng',
      isDefault: this.addresses.length === 0,
    };
  }

  startEditAddress(a: AddressEntry) {
    this.isNewAddress = false;
    this.editingAddress = { ...a };
  }

  cancelEditAddress() {
    this.editingAddress = null;
  }

  saveAddress() {
    const a = this.editingAddress;
    if (!a) return;
    const missing = [
      [a.receiver, 'tên người nhận'], [a.phone, 'số điện thoại'], [a.province, 'tỉnh / thành phố'],
      [a.district, 'quận / huyện'], [a.ward, 'phường / xã'], [a.street, 'số nhà, tên đường'],
    ].filter(([v]) => !String(v || '').trim()).map(([, n]) => n);
    if (missing.length) {
      this.notify.warning(`Vui lòng nhập ${missing.join(', ')}.`, { title: 'Thiếu thông tin địa chỉ' });
      return;
    }
    if (!/^(0|\+84)\d{9}$/.test(a.phone.replace(/\s/g, ''))) {
      this.notify.warning('Số điện thoại người nhận chưa đúng định dạng (VD: 0912345678).', { title: 'Số điện thoại không hợp lệ' });
      return;
    }
    let items = this.addresses.filter(x => x.id !== a.id);
    if (a.isDefault) items = items.map(x => ({ ...x, isDefault: false }));
    items.push({ ...a });
    const wasNew = this.isNewAddress;
    this.commitAddresses(items, () =>
      this.notify.success(wasNew ? 'Đã thêm địa chỉ mới vào sổ địa chỉ.' : 'Địa chỉ đã được cập nhật.', { title: 'Lưu địa chỉ thành công' }));
    this.editingAddress = null;
  }

  setDefaultAddress(a: AddressEntry) {
    const items = this.addresses.map(x => ({ ...x, isDefault: x.id === a.id }));
    this.commitAddresses(items, () =>
      this.notify.success(`"${a.label}" được đặt làm địa chỉ nhận hàng mặc định.`, { title: 'Đã đổi địa chỉ mặc định' }));
  }

  async deleteAddress(a: AddressEntry) {
    if (a.isDefault && this.addresses.length > 1) {
      this.notify.info('Hãy chọn một địa chỉ khác làm mặc định trước khi xoá địa chỉ này.', { title: 'Không thể xoá địa chỉ mặc định' });
      return;
    }
    const ok = await this.notify.confirm(`Xoá địa chỉ "${fullAddress(a)}" khỏi sổ địa chỉ?`, {
      title: 'Xoá địa chỉ?', confirmText: 'Xoá', cancelText: 'Giữ lại', danger: true, icon: 'delete_outline',
    });
    if (!ok) return;
    this.commitAddresses(this.addresses.filter(x => x.id !== a.id), () =>
      this.notify.success('Đã xoá địa chỉ.', { title: 'Đã xoá' }));
  }

  /** Lưu sổ địa chỉ; nếu địa chỉ mặc định thay đổi thì cập nhật Customer.Address trên server. */
  private commitAddresses(items: AddressEntry[], done: () => void) {
    if (!this.getCustomer) return;
    this.addressBook.save(this.getCustomer.id, items);
    this.addresses = this.addressBook.list(this.getCustomer.id);
    this.sortAddresses();
    const def = this.addresses.find(x => x.isDefault);
    const newDefault = def ? fullAddress(def) : '';
    if (newDefault === (this.getCustomer.address || '')) { done(); return; }
    const data = { ...this.getCustomer, address: newDefault, activated: true, gender: this.gender };
    this.customerMain.updateCustomer(this.getCustomer.id, data).subscribe({
      next: () => { if (this.getCustomer) this.getCustomer.address = newDefault; done(); },
      error: () => this.notify.error('Không thể cập nhật địa chỉ mặc định. Vui lòng thử lại.'),
    });
  }
  idUser!: string;
  img!: CloudinaryImage;
  publicIdPost!: string;
  imgFromUser!: CloudinaryImage;
  cloudName = "dpk9xllkq";
  uploadPreset = "angular_app";
  userImageSrc!: string;
  file!: File | null;
  getCustomerID()
{
  this.idcustomer=this.customer.getClaimValue();
  this.customerMain.CustomersId(this.idcustomer).subscribe
  ({
    next:(res)=>{
      this.getCustomer= res
      this.loadAddresses()
      this.idUser = res.id
      this.gender = res.gender;
      this.phone=res.phone;
      this.photo=res.photo;
      console.log(this.photo)
      if(res.address==null)
      {
        this.blameaddress.t=null;
        this.blameaddress.h=null;
        this.blameaddress.x=null
        this.blameaddress.ap=null;
      }else
      {
        this.blameaddress=extractAddressInfo(res.address)
      }
      const cloudConfig = new CloudConfig({cloudName: 'dpk9xllkq'});
      const urlConfig = new URLConfig({secure: true});
      console.log(this.photo)
      this.img = new CloudinaryImage(this.photo, cloudConfig, urlConfig);
      this.img.resize(fill().height(70).width(70))
    },
    error:(err)=>{
      console.error('Lỗi lấy dữ liệu ',err);
    },})
}
ngOnInit()
{

}
getOrdersByStatus(status: number): ShoppingCartItem[] {
  return this.shopingCart.filter(item => item.status === status);
}
Updatepass()
{
 const dataupdate={
    id: this.getCustomer?.id,
    fullName: this.getCustomer?.fullName,
    photo:this.getCustomer?.photo,
    activated: true,
    password: this.Dataupdatepassword.password,
    email: this.getCustomer?.email,
    gender: this.gender,
    address: this.getCustomer?.address,
    birthday: this.getCustomer?.birthday,
 }
  const password = this.Dataupdatepassword.passwordODL;
if(this.Dataupdatepassword.password==this.Dataupdatepassword.passwordconfirm)
{
  this.customer.updatepass(this.phone, password).subscribe
  ({
    next:(res)=>{
      this.idcustomer = this.customer.getClaimValue();
      console.log(dataupdate);
      this.customer.update(this.idcustomer, dataupdate).subscribe({
        next: (res) => {
          this.notify.success('Mật khẩu của bạn đã được cập nhật.', { title: 'Đổi mật khẩu thành công' })
        },
        error: (err) => {
          console.error('Lỗi thay đổi dữ liệu ', err);
        },
      });
    },
    error:(err)=>{
      console.error('Mật khẩu không đúng ',err);
    },})
}
else
{
  this.notify.error('Mật khẩu nhập lại không khớp.', { title: 'Đổi mật khẩu thất bại' })
}
}
Address()
{
  this.idcustomer=this.customer.getClaimValue();
  this.updateAddress()
  const dataupdate={
    id: this.idcustomer,
    fullName: this.getCustomer?.fullName,
    photo:this.getCustomer?.photo,
    activated: true,
    password: this.getCustomer?.password,
    email: this.getCustomer?.email,
    gender: this.gender,
    address: this.fulladdress,
    birthday: this.getCustomer?.birthday,
    phone:this.getCustomer?.phone
 }
 this.customerMain.updateCustomer(this.idcustomer,dataupdate).subscribe(
  {
    next: (res) => {
      this.getCustomerID()
      this.notify.success('Địa chỉ nhận hàng đã được cập nhật.', { title: 'Lưu địa chỉ thành công' })
    },
    error: (err) => {
      this.notify.error('Không thể lưu thay đổi. Vui lòng thử lại.');
    },
  }
 )

}

updateprofile()
{
  //công thêm 1 ngày
  if (this.getCustomer?.birthday ) {
    const originalDate = new Date(this.getCustomer.birthday);
    originalDate.setDate(originalDate.getDate() + 1);
    this.getCustomer.birthday = originalDate;
  }
  this.idcustomer=this.customer.getClaimValue();
  const dataupdate={
    id: this.idcustomer,
    fullName: this.getCustomer?.fullName,
    photo:this.getCustomer?.photo,
    activated: true,
    password: this.getCustomer?.password,
    email: this.getCustomer?.email,
    gender: this.gender,
    address: this.getCustomer?.address,
    birthday:  this.getCustomer?.birthday,
    phone:this.getCustomer?.phone
 }
 this.customerMain.updateCustomer(this.idcustomer,dataupdate).subscribe(
  {
    next: (res) => {
      window.location.reload();
      this.notify.success('Hồ sơ của bạn đã được cập nhật.', { title: 'Lưu hồ sơ thành công' })
    },
    error: (err) => {
      this.notify.error('Không thể lưu hồ sơ. Vui lòng thử lại.');
    },
  }
 )
}

CartShoping() {
  this.ordersservice.getHistoryOrders(this.idcustomer).subscribe(
    {
      next: (res) => {
        this.shopingCart = res;

        this.shopingCart.forEach(element => {
          for (let i = 0; i < element.image0.length; i++) {
            this.totalcart += element.price[i] * element.quantity[i];
          }
        });
      },
      error: (err) => {
        console.log(err);
      },
    }
  );
  this.totalcart+=20000
}
  onDateChange(event: any) {
    this.selectedDate = event.value;
    console.log('Selected Date:', this.selectedDate);
  }
//----------------------------------------
async logout()
{
  const ok = await this.notify.confirm('Bạn có chắc muốn đăng xuất khỏi tài khoản Wini BookStore?', {
    title: 'Đăng xuất?', confirmText: 'Đăng xuất', cancelText: 'Ở lại', danger: true, icon: 'logout',
  });
  if (!ok) { this.selectedMenuItem = this.currentPage; return; }
  localStorage.removeItem('access_token');
  this.notify.success('Hẹn gặp lại bạn!', { title: 'Đăng xuất thành công' })
  this.router.navigate(['home'])
}
// ------------------------------------------

  selectImage(): void {

    const fileInput = document.getElementById('file-input') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  async onSelect(event: any): Promise<void> {
    const inputFile = event.target as HTMLInputElement;
    if (inputFile && inputFile.files && inputFile.files.length > 0) {
      this.file = inputFile.files[0];
      console.log('Tên của tệp đã chọn:', this.file);
      const data = new FormData();
      data.append('file', this.file);
      data.append('upload_preset', 'angular_app');
      data.append('cloud_name', 'dpk9xllkq');

      this.upload.uploadImage(data).subscribe({
        next: (res: any) => {
          this.publicIdPost = res.public_id;

          if (this.publicIdPost) {
            const customerUpdateData = {
              id: this.getCustomer?.id,
              fullName: this.getCustomer?.fullName,
              photo: this.publicIdPost,
              activated: true,
              password: this.getCustomer?.password,
              email: this.getCustomer?.email,
              gender: this.getCustomer?.gender,
              address: this.getCustomer?.address,
              birthday: this.getCustomer?.birthday,
              phone: this.getCustomer?.phone
            };

            console.log(customerUpdateData);
            this.customerMain.updateCustomer(this.idUser, customerUpdateData).subscribe({
              next:() => {
                window.location.reload();
                this.notify.success('Ảnh đại diện đã được cập nhật.', { title: 'Tải ảnh thành công' });
              },
              error: (err: any) => {
                console.error("Lỗi khi cập nhật dữ liệu:", err);
              }
            });
          }
        },
        error: (err: any) => {
          console.error("Lỗi khi upload ảnh:", err);
        }
      });
    }
  }


  //Địa chỉ
  city: string ='';
  district: string = '';
  ward: string = '';
  apt:string='';
  detailedAddress: string = '';
  disableAddressFields: boolean = false;
  fulladdress:string='';
  updateAddress() {
    this.detailedAddress = `${', '+'' +this.blameaddress.x? this.blameaddress.x + ', ' : ''}${this.blameaddress.h? this.blameaddress.h + ', ' : ''}${ this.blameaddress.t}`;
    this.fulladdress = `${this.apt ? this.apt + ', ' : ''}${this.blameaddress.x ? this.blameaddress.x + ', ' : ''}${this.blameaddress.h ? this.blameaddress.h + ', ' : ''}${this.blameaddress.t || ''}`;
    this.disableAddressFields = this.detailedAddress.trim() !== ''; // Kiểm tra xem có địa chỉ chi tiết không để vô hiệu hóa trường
    console.log(this.fulladdress)
 }
 bills: any[] = [];
 loadingBills = false;
 StatusBill(status:string)
 {
  this.bills=[]
  this.loadingBills = true;
  this.loadOrderCounts();
  this.billService.getBillStatus(this.idcustomer,status).subscribe({
    next:(res:any[]) => {
      this.bills = [...(res || [])].sort((a, b) => String(b.billDate).localeCompare(String(a.billDate)));
      this.loadingBills = false;
      if (this.same(status, 'Đã Giao')) this.loadMyReviews();
    },
    error: () => {
      // API trả 404 khi không có đơn ở trạng thái này
      this.bills = [];
      this.loadingBills = false;
    }
  });
}

 // ---------- Chi tiết đơn hàng ----------
 orderCounts: Record<string, number> = {};
 readonly orderSteps = [
   { status: 'Chờ Xác Nhận', label: 'Đã đặt hàng', icon: 'receipt_long' },
   { status: 'Đã Xác Nhận', label: 'Đã xác nhận', icon: 'fact_check' },
   { status: 'Đang Giao', label: 'Đang giao', icon: 'local_shipping' },
   { status: 'Đã Giao', label: 'Hoàn thành', icon: 'inventory' },
 ];

 /** Số đơn ở mỗi trạng thái (hiện trên tab) */
 loadOrderCounts() {
   if (!this.idcustomer) return;
   for (const t of this.orderTabs) {
     this.billService.getBillStatus(this.idcustomer, t.status).subscribe({
       next: (res: any[]) => this.orderCounts[t.status] = (res || []).length,
       error: () => this.orderCounts[t.status] = 0,
     });
   }
 }

 private same(a: string | null | undefined, b: string) {
   return (a || '').toLocaleLowerCase('vi') === b.toLocaleLowerCase('vi');
 }

 isCancelled(bill: any) { return this.same(bill.status, 'Hủy Đơn'); }

 /** Vị trí bước hiện tại trên thanh tiến trình (0..3) */
 stepIndex(bill: any): number {
   return Math.max(0, this.orderSteps.findIndex(s => this.same(bill.status, s.status)));
 }

 statusClass(bill: any): string {
   if (this.isCancelled(bill)) return 'st-cancel';
   return ['st-pending', 'st-confirmed', 'st-shipping', 'st-done'][this.stepIndex(bill)];
 }

 /** Phương thức + trạng thái thanh toán dễ đọc */
 paymentInfo(bill: any): { method: string; status: string; paid: boolean; icon: string } {
   const ps = (bill.paymentStatus || '').toLocaleLowerCase('vi');
   const method = bill.paymentMethod || (ps === 'paypal' ? 'PayPal' : ps === 'vnpay' ? 'VNPay' : 'COD');
   const online = method !== 'COD';
   const paid = online || ps === 'đã thanh toán';
   let status = paid ? 'Đã thanh toán' : 'Chưa thanh toán';
   if (this.isCancelled(bill) && online) status = 'Đã hoàn tiền';
   const label = method === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : `Thanh toán qua ${method}`;
   return { method: label, status, paid, icon: method === 'COD' ? 'payments' : 'account_balance_wallet' };
 }

 billSubtotal(bill: any): number {
   return bill.subtotal ?? (bill.orderDetails || []).reduce((t: number, o: any) => t + (o.unitPrice || 0), 0);
 }

 billItemCount(bill: any): number {
   return (bill.orderDetails || []).reduce((t: number, o: any) => t + (o.quantity || 0), 0);
 }

 async cancelOrder(bill: any) {
   const ok = await this.notify.confirm(`Bạn chắc chắn muốn huỷ đơn ${bill.id}? Thao tác này không thể hoàn tác.`, {
     title: 'Huỷ đơn hàng?', confirmText: 'Huỷ đơn', cancelText: 'Giữ đơn', danger: true, icon: 'cancel',
   });
   if (!ok) return;
   this.billService.updateBillStatus(bill.id, 'Hủy Đơn').subscribe({
     next: () => {
       this.notify.success(`Đơn ${bill.id} đã được huỷ.`, { title: 'Đã huỷ đơn' });
       this.StatusBill(this.activeOrderTab);
     },
     error: () => this.notify.error('Không thể huỷ đơn lúc này. Vui lòng liên hệ hotline 0930 232 555.'),
   });
 }

 // ---------- Đánh giá sách đã mua (chỉ đơn Hoàn thành) ----------
 /** bookId → đánh giá của tôi (null = chưa đánh giá) */
 myReviews: Record<string, any | null> = {};
 reviewTarget: { book: { bookId: string; title: string; image?: string | null }; existing: any } | null = null;

 private loadMyReviews() {
   const ids = [...new Set(this.bills.flatMap((b: any) => (b.orderDetails || []).map((o: any) => o.bookId)))];
   for (const id of ids) {
     this.reviewsService.getProductReviewByBookId(id).subscribe({
       next: (list: any[]) => this.myReviews[id] = (list || []).find(r => r.customerId === this.idcustomer) ?? null,
       error: () => this.myReviews[id] = null,
     });
   }
 }

 openReview(detail: any) {
   this.reviewTarget = {
     book: { bookId: detail.bookId, title: detail.title || detail.bookId, image: detail.bookImage },
     existing: this.myReviews[detail.bookId] || null,
   };
 }

 onReviewSaved() {
   this.reviewTarget = null;
   this.loadMyReviews();
 }

 openOrderBook(detail: any) {
   this.router.navigate(['product', `${(detail.title || 'sach').replace(/\s+/g, '-')}-${detail.bookId}`]);
 }
 }

function extractAddressInfo(fullAddress:string) {
  const addressParts = fullAddress.split(',').map(part => part.trim());
  // Kiểm tra số lượng phần tử trong mảng để đảm bảo đủ thông tin
  if (addressParts.length < 4) {
    return null; // Địa chỉ không đầy đủ thông tin
  }

  const [ap, x, h, t] = addressParts;

  return {
    ap: ap,
    x: x,
    h: h,
    t: t
  };
}

