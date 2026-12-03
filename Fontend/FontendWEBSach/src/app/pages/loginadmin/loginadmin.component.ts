import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UsersService } from 'src/services/Users/users.service';
import { environment } from '../../environments/environment';

type Step = 'email' | 'otp' | 'reset';

@Component({
  selector: 'app-loginadmin',
  templateUrl: './loginadmin.component.html',
  styleUrls: ['./loginadmin.component.css']
})
export class LoginadminComponent implements OnInit, OnDestroy {
  /** Hiện khung "Tài khoản demo" khi chạy với dữ liệu giả */
  readonly isDemo: boolean = !!(environment as any).useMockApi;
  readonly demoAccounts = [
    { role: 'Quản lý', email: 'admin@wini.vn', password: 'admin123', note: 'Toàn quyền: doanh thu, nhân viên, voucher...' },
    { role: 'Nhân viên', email: 'staff@wini.vn', password: 'staff123', note: 'Sách, đơn hàng, bình luận' },
  ];

  DataLogin: any = { email: '', password: '' };
  DataForget: any = { email: '' };
  showPass = false;
  loading = false;
  loginError = '';

  step: Step = 'email';
  otp: string[] = new Array(6).fill('');
  newPassword = '';
  confirmPassword = '';
  message = '';
  messageType: 'ok' | 'err' = 'ok';
  demoOtp = '';
  resendIn = 0;
  private timer: any;

  constructor(private usersService: UsersService, private router: Router) {}

  ngOnInit(): void {
    // Đã đăng nhập rồi thì vào thẳng trang quản trị
    const token = localStorage.getItem('user_token');
    const role = localStorage.getItem('role');
    if (token && token !== 'undefined' && role) this.goHome(role);
  }

  ngOnDestroy(): void { clearInterval(this.timer); }

  private goHome(role: string): void {
    this.router.navigate([role === 'Quản lý' ? 'revenue-admin' : 'order-admin']);
  }

  fillAccount(a: { email: string; password: string }): void {
    this.DataLogin = { email: a.email, password: a.password };
    this.loginError = '';
  }

  login(): void {
    this.loginError = '';
    const email = (this.DataLogin.email || '').trim();
    const password = this.DataLogin.password || '';
    if (!email || !password) { this.loginError = 'Vui lòng nhập email và mật khẩu.'; return; }
    this.loading = true;
    this.usersService.signIn(email, password).subscribe({
      next: (res) => {
        this.loading = false;
        if (!res?.token || !res?.role) {
          this.clearSession();
          this.loginError = 'Phản hồi đăng nhập không hợp lệ.';
          return;
        }
        this.goHome(res.role);
      },
      error: (err) => {
        this.loading = false;
        this.clearSession();
        this.loginError = err?.status === 0
          ? 'Không kết nối được máy chủ. Hãy kiểm tra backend đang chạy.'
          : 'Email hoặc mật khẩu không đúng.';
      }
    });
  }

  private clearSession(): void {
    localStorage.removeItem('user_token');
    localStorage.removeItem('role');
  }

  // ---------- Quên mật khẩu ----------
  private setMsg(text: string, type: 'ok' | 'err' = 'ok'): void { this.message = text; this.messageType = type; }

  sendOtp(): void {
    const email = (this.DataForget.email || '').trim();
    if (!email) { this.setMsg('Vui lòng nhập email.', 'err'); return; }
    this.loading = true;
    this.usersService.sendOtpEmail(email).subscribe({
      next: (res) => {
        this.loading = false;
        this.otp = new Array(6).fill('');
        this.demoOtp = res?.demoOtp || '';
        this.step = 'otp';
        this.setMsg('Đã gửi mã OTP tới email của bạn (hiệu lực 5 phút).');
        this.startCountdown();
        setTimeout(() => document.getElementById('otp-0')?.focus());
      },
      error: (err) => {
        this.loading = false;
        this.setMsg(err?.error?.message || 'Không gửi được OTP. Kiểm tra lại email.', 'err');
      }
    });
  }

  private startCountdown(): void {
    clearInterval(this.timer);
    this.resendIn = 60;
    this.timer = setInterval(() => {
      this.resendIn--;
      if (this.resendIn <= 0) clearInterval(this.timer);
    }, 1000);
  }

  onOtpInput(event: any, index: number): void {
    const input = event.target as HTMLInputElement;
    const digit = (input.value || '').replace(/\D/g, '').slice(-1);
    this.otp[index] = digit;
    input.value = digit;
    if (digit && index < 5) document.getElementById('otp-' + (index + 1))?.focus();
    if (this.otp.join('').length === 6) this.verifyOtp();
  }

  onOtpKeydown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Backspace' && !this.otp[index] && index > 0) {
      document.getElementById('otp-' + (index - 1))?.focus();
    }
  }

  onOtpPaste(event: ClipboardEvent): void {
    const text = (event.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    event.preventDefault();
    this.otp = Array.from({ length: 6 }, (_, i) => text[i] || '');
    if (text.length === 6) this.verifyOtp();
  }

  fillDemoOtp(): void {
    this.otp = this.demoOtp.split('');
    this.verifyOtp();
  }

  verifyOtp(): void {
    const code = this.otp.join('');
    if (code.length !== 6 || this.loading) return;
    this.loading = true;
    this.usersService.verifyOtp(this.DataForget.email.trim(), code).subscribe({
      next: () => {
        this.loading = false;
        this.step = 'reset';
        this.setMsg('Xác thực OTP thành công. Hãy đặt mật khẩu mới.');
      },
      error: () => {
        this.loading = false;
        this.otp = new Array(6).fill('');
        this.setMsg('Mã OTP không đúng hoặc đã hết hạn.', 'err');
        document.getElementById('otp-0')?.focus();
      }
    });
  }

  resetPassword(): void {
    if (this.newPassword.length < 6) { this.setMsg('Mật khẩu mới tối thiểu 6 ký tự.', 'err'); return; }
    if (this.newPassword !== this.confirmPassword) { this.setMsg('Mật khẩu nhập lại không khớp.', 'err'); return; }
    this.loading = true;
    this.usersService.updatePassword(this.DataForget.email.trim(), this.newPassword).subscribe({
      next: () => {
        this.loading = false;
        // Quay lại màn đăng nhập với email + mật khẩu mới đã điền sẵn
        this.DataLogin = { email: this.DataForget.email.trim(), password: this.newPassword };
        this.backToLogin();
        this.loginError = '';
        this.loginInfo = 'Đổi mật khẩu thành công! Bấm Đăng nhập để tiếp tục.';
      },
      error: () => {
        this.loading = false;
        this.setMsg('Không đổi được mật khẩu. Vui lòng thử lại.', 'err');
      }
    });
  }
  loginInfo = '';

  backToLogin(): void {
    const chk = document.getElementById('chk') as HTMLInputElement | null;
    if (chk) chk.checked = false;
    this.step = 'email';
    this.otp = new Array(6).fill('');
    this.newPassword = this.confirmPassword = this.message = this.demoOtp = '';
    clearInterval(this.timer);
    this.resendIn = 0;
  }
}
