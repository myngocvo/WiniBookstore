import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { bookimg } from '../../../interfaces/bookimg';
import { Author } from '../../../interfaces/Author';
import { Category } from '../../../interfaces/Category';
import { BookDetail } from '../../../interfaces/bookdetail';
import { Supplier } from '../../../interfaces/Supplier';
import { Router } from '@angular/router';
import { BooksService } from 'src/services/Books/books.service';
import { NgbRatingConfig, NgbRatingModule } from '@ng-bootstrap/ng-bootstrap';
import { NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { NgbTypeaheadModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import { JsonPipe } from '@angular/common';
import { CartsService } from 'src/services/Carts/carts.service';
import { CustomerService } from 'src/services/customer/customer.service';
import {BookDetailsViewModel} from 'src/interfaces/fullbook';
import { ProductViewService } from 'src/services/ProductView/product-view.service';
import { ProductReviewBookid } from 'src/interfaces/ProductView';
import { SharedataService } from 'src/services/sharedata/sharedata.service';
import { NotifyService } from 'src/services/notify/notify.service';
import { BillsService } from 'src/services/Bills/bills.service';
@Component({ selector: 'app-product',
  templateUrl: './product.component.html',
  styleUrls: ['./product.component.css'],
  providers: [ NgbModalConfig, NgbModal,NgbRatingConfig, NgbTypeaheadModule, FormsModule, JsonPipe, NgbRatingModule ]
})
export class ProductComponent implements OnInit {
  pageSize =  10;
  page = 1;
  // model:any
  product:  | null = null;
  productful: BookDetailsViewModel| null = null;
  productSameCategoryID: any[] = [];
  imgID: bookimg | null = null;
  author:Author[]  = [];
  Category:Category[]=[];
  Suplier:Supplier[]=[];
  book: any[] = [];
  imgbook:bookimg[]=[]
  selectedImage: string='' // Variable to store the selected image
  addproductID:string=''
  idcustomer:string='';
  idCategory:string='';
  loadedBooksCount: number = 0;
  bookdetail:BookDetail[]=[];
  productViewinterface:ProductReviewBookid[]=[];
  ratingStatistical: any[] = [];
  averageRating: number=0;
  averageRating1: number=0;
  totalVotes:number=0;
  commemtrating: { rating?: number, comment?: string } = {};
  quantity: { [key: string]: number} = {};
  checkedProductIds: string[] = [];
  productsPrice: { [id: string]: number} = {};
  quantityfirst:number=1;
  maxquantity: number = 0;
  productId: string | null = null;
  productName:string| null=null;
  constructor(public notify: NotifyService, 
    private route: ActivatedRoute,
    private router: Router, private books: BooksService,
    private cartsService:CartsService,
    private customer: CustomerService,
    private productView:ProductViewService,
    private sharedata:SharedataService,
    private bills: BillsService,
    //rating-comment
    config: NgbModalConfig,
		private modalService: NgbModal,
    ) {
      config.backdrop = 'static';
      config.keyboard = false;
    }
  // ================= Đánh giá =================
  /** id khách đang đăng nhập ('' nếu chưa đăng nhập) */
  get meId(): string {
    return localStorage.getItem('access_token') ? (this.customer.getClaimValue() || '') : '';
  }
  /** Đánh giá đang sửa (mở hộp thoại) */
  editingReview: any = null;
  /** Khách đã có đơn "Đã Giao" chứa cuốn sách này → được đánh giá (từ mục Đơn hàng) */
  canReviewFromOrders = false;

  get myReview(): any {
    return this.meId ? this.productViewinterface.find(r => r.customerId === this.meId) : null;
  }

  /** Đánh giá của mình lên đầu, còn lại mới nhất trước */
  get sortedReviews(): any[] {
    const me = this.meId;
    return [...this.productViewinterface].sort((a, b) =>
      Number(b.customerId === me) - Number(a.customerId === me) ||
      String(b.ngayCommemt).localeCompare(String(a.ngayCommemt)));
  }

  private checkPurchased() {
    const me = this.meId;
    this.canReviewFromOrders = false;
    if (!me || !this.productId) return;
    this.bills.getBillStatus(me, 'Đã Giao').subscribe({
      next: (list: any[]) => {
        this.canReviewFromOrders = (list || []).some(b => (b.orderDetails || []).some((o: any) => o.bookId === this.productId));
      },
      error: () => this.canReviewFromOrders = false,
    });
  }

  onReviewSaved() {
    this.editingReview = null;
    this.getProductView();
    if (this.productId) this.getProductReviewaAverag(this.productId);
    this.getRatingStatistical();
  }

    //modal-rating
   open(content:any)
    {
      this.idcustomer=this.customer.getClaimValue();
      // Lấy token từ Local Storage
      const token = localStorage.getItem('access_token');
  // Kiểm tra xem token có tồn tại không
    if (token) {
    // Bạn có thể sử dụng giá trị token ở đây
    this.modalService.open(content);
  }else
  {
    this.notify.warning('Vui lòng đăng nhập để viết đánh giá.', { title: 'Bạn chưa đăng nhập' })
  }
    }
  // Method to change the selected image
  changeImage(imageUrl: string): void {
    this.selectedImage = imageUrl;
  }
  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const combinedParam = params.get('combinedParam');
      if (combinedParam) {
        const lastDashIndex = combinedParam.lastIndexOf('-');
        this.productId = combinedParam.substring(lastDashIndex + 1);
        this.productName = combinedParam.substring(0, lastDashIndex);
        // Sử dụng productId để tải thông tin sản phẩm
        if (this.productId) {
          this.getproductid();
          this.getProductReviewaAverag(this.productId);
          this.onPageChange(this.page);
          this.sameCategory(1);
          this.quantity = {}; 
          this.checkedProductIds = [];
          this.selectedImage='';
          this.productsPrice={}
        }
      }
    });
  }

getproductid()
{
    if (this.productId) {
        this.books.getBookDetailsWithImagesid(this.productId).subscribe({
          next:(res)=>
          {
            console.log('API Response:', res);
            this.productful = res;
            this.idCategory = res.catergoryID;
            this.productsPrice[res.bookId]=(1-res.pricePercent)*res.unitPrice;
            this.maxquantity = res.quantity ?? 0;
            console.log(this.maxquantity)
            this.checkedProductIds.push(res.bookId);
            this.sameCategory(1);
            this.getProductView();
            this.getRatingStatistical();
            this.checkPurchased();
          },
          error:(err)=>
          {
            console.error('lỗi', err);
          }
        })
    }
}
getRatingStatistical()
{
  if(this.productId)
  {
    this.productView.getProductReviewRatingBookId(this.productId).subscribe({
      next: (response) => {
        this.ratingStatistical=response
        console.log(this.ratingStatistical)
        this.totalVotes = this.calculateTotalVotesRatingAcount(this.ratingStatistical);
      },
      error: (error: any) => {
        console.error('', error);
      }
    });
  }
}
sameCategory(page: number = 1) {
  this.books.getBookdetailsByCategory(this.idCategory, page, this.pageSize)
    .subscribe({
      next: (response) => {
        // Ensure that response has 'data' property and it is an array
        if (response && response.data && Array.isArray(response.data)) {
          this.productSameCategoryID = response.data;
          this.loadedBooksCount = response.totalCount;

          // Create an array of observables for each product
          const observables = this.productSameCategoryID.map((book) =>
            this.getAvergaProductRating(book.bookId)
          );

          // Use forkJoin to combine observables into a single observable
          forkJoin(observables).subscribe((ratings) => {
            // Assign each rating to its corresponding book
            ratings.forEach((rating, index) => {
              this.productSameCategoryID[index].averageRating1 = rating !== null ? rating : 0;
            });
          });
        } else {
          console.error('Invalid response format:', response);
        }
      },
      error: (error: any) => {
        console.error('Error loading books by category:', error);
      }
    });
}

getAvergaProductRating(productId: string): Observable<number | null> {
  return this.productView.getProductReviewaAveragBookId(productId)
    .pipe(
      catchError((error: any) => {
        console.error(`${productId}:`, error);
        // Set a default value of null when there's an error or the rating is not found
        return of(null);
      })
    );
}

addCart()
{
  this.idcustomer=this.customer.getClaimValue();
 console.log( this.productId+this.idcustomer)
  const dataCart={
    id: this.productId+this.idcustomer,
    bookId:this.productId ,
    customerId: this.idcustomer,
  }
    this.cartsService.addCarts(dataCart).subscribe({
      next: (res: any[]) => {
       this.notify.success('Sách đã được thêm vào giỏ hàng.', { title: 'Đã thêm vào giỏ' })
      },
      error: (err) => {
        this.notify.info('Cuốn sách này đã có trong giỏ hàng của bạn.', { title: 'Đã có trong giỏ' })
      },
    });
}
getProductView()
{
  if(this.productId)
  {
    this.productView.getProductReviewByBookId(this.productId).subscribe({
      next: (response) => {
        this.productViewinterface=response
      },
      error: () => {
        // API trả 404 khi sách chưa có đánh giá
        this.productViewinterface = [];
      }
    });
  }
}
getProductReviewaAverag(productId:string)
{
  this.productView.getProductReviewaAveragBookId(productId).subscribe({
    next: (response) => {
      this.averageRating=response
    },
    error: (error: any) => {
      console.error('Error loading books:', error);
    }
  });
}
portratingcommen()
{
  this.idcustomer=this.customer.getClaimValue();
  const dataProductView=
  {
    id:this.productId+ this.idcustomer,
    customerId: this.idcustomer,
    bookId: this.productId,
    rating: this.commemtrating.rating || 5, // Provide a default value if rating is undefined
    comment: this.commemtrating.comment || '',
    ngayCommemt: new Date(),

  }
  this.productView.addProductReview(dataProductView).subscribe({
    next: (res) => {
      this.getProductView()
      if(this.productId)
      {
      this.getProductReviewaAverag(this.productId);
      }
      this.getRatingStatistical();
      this.sameCategory()
     this.notify.success('Cảm ơn bạn đã đánh giá sản phẩm!', { title: 'Đã gửi đánh giá' });
    },
    error: (err) => {
      this.notify.info('Bạn đã đánh giá sản phẩm này rồi.')
    },
  });
}
//-------------------------------thay đôi số page khi chuyển trang
onPageChange(newPage: number): void {
  this.page = newPage;
   this.sameCategory(this.page);
}

percent1(price: number, per: number): number { return price *(1- per) ;}

percent2(per:number){ return '-'+per*100+'%'; }

navigateToProduct(productId: string, productName: string) {
  const sanitizedProductName = productName.replace(/\s+/g, '-');
  const combined = `${sanitizedProductName}-${productId}`;
  this.router.navigate(['product', combined]);
  


}
updateQuantity(bookId: string,  newQuantity: number | undefined): void {
    this.quantity[bookId] = parseInt(newQuantity?.toString() ?? '0', 10);
}
calculateTotalVotesRatingAcount(ratingStatistical: any[]): number {
    return ratingStatistical.reduce((total, item) => total + item.count, 0);
}
onRatingChange(selectedRating: number) {
    this.commemtrating.rating=selectedRating
}
payment() {
  if (this.productId) {
    // Nếu chưa có số lượng, gán giá trị mặc định
    if (this.quantity[this.productId] == null) {
      this.quantity[this.productId] = this.quantityfirst ?? 0;
    }

    // Tạo một khóa duy nhất (ví dụ sử dụng thời gian hiện tại)
    const uniqueKey = `payment_${new Date().getTime()}`;

    // Lưu trữ dữ liệu vào sessionStorage
    sessionStorage.setItem(`${uniqueKey}_checkedProductIds`, JSON.stringify(this.checkedProductIds));
    sessionStorage.setItem(`${uniqueKey}_productsPrice`, JSON.stringify(this.productsPrice));
    sessionStorage.setItem(`${uniqueKey}_quantity`, JSON.stringify(this.quantity));

    // Điều hướng với khóa duy nhất trong queryParams
    if (this.quantity[this.productId] != 0) {
      this.router.navigate(['payment'], {
        queryParams: { sessionKey: uniqueKey }
      });
    } else {
      this.notify.warning('Vui lòng chọn số lượng.');
    }
  }
}


}

