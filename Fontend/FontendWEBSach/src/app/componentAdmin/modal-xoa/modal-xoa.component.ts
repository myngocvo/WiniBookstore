import { Component, Output, EventEmitter, Input } from '@angular/core';
import { VoucherService } from 'src/services/Voucher/voucher.service';
import { CustomermainService } from 'src/services/customermain/customermain.service';
import { BooksService } from 'src/services/Books/books.service';
import { ProductViewService } from 'src/services/ProductView/product-view.service';
import { CategoriesService } from 'src/services/Categories/categories.service';
import { SupliersService } from 'src/services/Supliers/supliers.service';
import { AuthorsService } from 'src/services/Authors/authors.service';
import { Router } from '@angular/router';
import { NotifyService } from 'src/services/notify/notify.service';
@Component({
  selector: 'app-modal-xoa',
  templateUrl: './modal-xoa.component.html',
  styleUrls: ['./modal-xoa.component.css']
})
export class ModalXoaComponent {
  constructor(public notify: NotifyService, 
    private router: Router,
    private BookAll: BooksService,
    private Vouchers: VoucherService,
    private customer: CustomermainService,
    private View: ProductViewService,
    private Author: AuthorsService,
    private Category: CategoriesService,
    private Supplier: SupliersService

  ) { };
  @Input() idDeleteVoucher: any;
  @Input() idCustomerDelete: any;
  @Input() idbookDelete: any;
  @Input() idReview: any;
  @Input() idAuthor: any;
  @Input() idCategory: any;
  @Input() idSupplier: any;
  @Output() closeModalEvent = new EventEmitter<void>();
  isModalVisible = false;
  delete(id: any) {
    this.customer.deleteCustomer(id).subscribe({
      next: res => {
        this.notify.success('Đã xoá khách hàng.')
        window.location.reload();
      },
      error: err => {
        console.log("Lỗi khi xóa: ", err)
      }
    })
  }

  deleteVoucher(idVoucher: string) {
    console.log("voucherrrrrrrrrrrr")
    this.Vouchers.DeleteVoucher(idVoucher).subscribe({
      next: res => {
        this.notify.success('Đã xoá voucher.')
        window.location.reload();
      },
      error: err => {
        console.log("Lỗi khi xóa: ", err)
      }
    })
  }

  deletebook(idbook: string) {
    console.log(idbook)
    this.BookAll.deleteBookById(idbook).subscribe({
      next: (res) => {
        this.notify.success('Đã xoá sách.')
        window.location.reload();
      },
      error: (err) => {
        console.log("Lỗi khi xóa: ", err)

      },
    });
  }

  deleteView(idReview: string) {
    this.View.deleteProductReview(idReview).subscribe({
      next: (res) => {
        this.notify.success('Đã xoá thành công.')
        window.location.reload();
      },
      error: (err) => {
        console.log("Lỗi khi xóa: ", err)
      },
    });
  }

  deleteAuthor(idAuthor: string) {
    console.log(idAuthor)
    this.Author.deleteAuthorById(idAuthor).subscribe({
      next: (res) => {
        this.notify.success('Đã xoá tác giả.')
        window.location.reload();
      },
      error: (err) => {
        console.log("Lỗi khi xóa: ", err)
      },
    });
  }
  deleteCategory(idCategory: string) {
    console.log(idCategory)
    this.Category.deleteCategoryrById(idCategory).subscribe({
      next: (res) => {
        this.notify.success('Đã xoá thể loại.')
        window.location.reload();
      },
      error: (err) => {
        console.log("Lỗi khi xóa: ", err)
      },
    });
  }
  deleteSuppiler(idSupplier: string) {
    console.log(idSupplier)
    this.Supplier.deleteSupplierId(idSupplier).subscribe({
      next: (res) => {
        this.notify.success('Đã xoá nhà cung cấp.')
        window.location.reload();
      },
      error: (err) => {
        console.log("Lỗi khi xóa: ", err)
      },
    });
  }

  confirmDelete(): void {
    if (this.idReview != undefined) {
      this.deleteView(this.idReview);
    }
    if (this.idDeleteVoucher!= undefined) {
      this.deleteVoucher(this.idDeleteVoucher);
    }
    if (this.idCustomerDelete != undefined) {
      this.delete(this.idCustomerDelete);
    }
    if (this.idbookDelete != undefined) {
      this.deletebook(this.idbookDelete);
    }
    if (this.idAuthor != undefined&&this.idAuthor != '') {
      this.deleteAuthor(this.idAuthor);
    }
    if (this.idCategory != undefined&&this.idCategory != '') {
      this.deleteCategory(this.idCategory);
    }
    if (this.idSupplier != undefined && this.idSupplier != '') {
      this.deleteSuppiler(this.idSupplier);
    }
    this.closeModalEvent.emit();
  }

  closeModal(): void {
    this.closeModalEvent.emit();
  }
}
