import { Component , Output, EventEmitter, Input} from '@angular/core';
import { UsersService } from 'src/services/Users/users.service';
import { NotifyService } from 'src/services/notify/notify.service';
@Component({
  selector: 'app-modal-add-stakholderbook',
  templateUrl: './modal-add-stakholderbook.component.html',
  styleUrls: ['./modal-add-stakholderbook.component.css']
})
export class ModalAddStakholderbookComponent {
  constructor(public notify: NotifyService, private staffs: UsersService) {}

  DataStaff: any = {}
  @Output() closeModalEvent = new EventEmitter<void>();

  isModalVisible = false;

  addStaff() {
    const dataStaff = {
      Id: this.DataStaff.Phone,
      FullName: this.DataStaff.FullName,
      Password: this.DataStaff.Password,
      Email: this.DataStaff.Email,
      Phone: this.DataStaff.Phone,
      Bills: [],
      UserRoles: []
    }
    this.staffs.PostUser(dataStaff).subscribe({
      next: res => {
        this.notify.success('Đã thêm nhân viên mới.')
      },
      error: err => {
        console.log("Lỗi khi thêm dữ liệu: ", err)
      }
    })
  }

  closeModal(): void {
      this.closeModalEvent.emit();
  }


}
