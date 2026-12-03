import { Component, Output, EventEmitter } from '@angular/core';
import { CategoriesService } from 'src/services/Categories/categories.service';

import { NotifyService } from 'src/services/notify/notify.service';
@Component({
  selector: 'app-add-category',
  templateUrl: './add-category.component.html',
  styleUrls: ['../add-author/add-author.component.css']
})
export class AddCategoryComponent {

  @Output() closeModalEvent = new EventEmitter<void>();
  isModalVisible = false;
  categoryData: any = {};
  constructor(public notify: NotifyService, private categories: CategoriesService) 
  {
    this.generateRandomId();
  }
  generateRandomId(): void {
    this.categoryData.id = 'C_' + Math.random().toString(36).substr(2, 8).toUpperCase();;
  }
  
  addCategory(): void {
    const formData =
    {
      id: this.categoryData.id,
      name: this.categoryData.name,
    }
    this.categories.createCategory(formData).subscribe({
      next: (res) => {
        this.notify.success('Đã thêm dữ liệu mới.');
        this.closeModal();
        this.categories.Categories();
        setTimeout(() => {
          window.location.reload();
        }, 100); 
      },
      error: (err) => {
        console.error('Error:', err);
        this.notify.error('Không thể lưu thay đổi. Vui lòng thử lại.');
      },
    });
  }
 
  closeModal(): void {
    this.closeModalEvent.emit();
  }
}
