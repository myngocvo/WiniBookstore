import { Component, OnInit } from '@angular/core';
import { OrdersService } from 'src/services/Orders/orders.service';
import * as XLSX from 'xlsx';

interface ProductDetail {
  name: string;
  unitPrice: number;
  quantitySold: number;
  totalRevenue: number;
}

@Component({
  selector: 'app-revenue-admin',
  templateUrl: './revenue-admin.component.html',
  styleUrls: ['./revenue-admin.component.css']
})
export class RevenueAdminComponent implements OnInit {
  rows: any[] = [];
  productDetails: ProductDetail[] = [];
  Doanhthu = 0;
  quantity = 0;
  totalproduct = 0;
  fromDate = '';
  toDate = '';
  loading = true;
  error = '';

  constructor(private orders: OrdersService) {}

  ngOnInit(): void {
    this.orders.getRevenueRows().subscribe({
      next: res => { this.rows = res || []; this.loading = false; this.calculate(); },
      error: err => { this.loading = false; this.error = 'Không tải được dữ liệu doanh thu.'; console.error(err); }
    });
  }

  clearFilter(): void { this.fromDate = this.toDate = ''; this.calculate(); }

  calculate(): void {
    const from = this.fromDate ? new Date(this.fromDate + 'T00:00:00').getTime() : -Infinity;
    const to = this.toDate ? new Date(this.toDate + 'T23:59:59').getTime() : Infinity;
    const map = new Map<string, ProductDetail>();
    let revenue = 0, qty = 0;
    for (const r of this.rows) {
      const t = r.orderDate ? new Date(r.orderDate).getTime() : NaN;
      if (!isNaN(t) && (t < from || t > to)) continue;
      const q = r.quantity || 0;
      const total = r.unitPrice || 0; // unitPrice lưu thành tiền của dòng hàng
      revenue += total; qty += q;
      const key = r.bookId;
      const d = map.get(key) || { name: r.bookName || key, unitPrice: q ? total / q : total, quantitySold: 0, totalRevenue: 0 };
      d.quantitySold += q; d.totalRevenue += total;
      map.set(key, d);
    }
    this.productDetails = [...map.values()].sort((a, b) => b.totalRevenue - a.totalRevenue);
    this.Doanhthu = revenue; this.quantity = qty; this.totalproduct = map.size;
  }

  exportToExcel(): void {
    const ws = XLSX.utils.table_to_sheet(document.getElementById('table'));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, 'ThongKeSachDaBan.xlsx');
  }
}
