# WebQuanLyCuaHangSach

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 16.2.1.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.

## Chế độ demo (không cần backend)

Bật sẵn qua `useMockApi: true` trong `src/app/environments/environment*.ts`. Mọi request tới `https://localhost:7009/api/...` được `src/mock/mock-api.interceptor.ts` trả lời bằng dữ liệu mẫu (`src/mock/mock-seed.ts`, ảnh trong `src/assets/mock`). Dữ liệu thay đổi (giỏ hàng, đơn hàng, sách mới...) được lưu trong localStorage của trình duyệt.

- Khách hàng: SĐT `0912345678` / mật khẩu `12345678`
- Quản trị (`/admin`): `admin@wini.vn` / `admin123` (Quản lý), `staff@wini.vn` / `staff123` (Nhân viên)
- Khôi phục dữ liệu gốc: mở `http://localhost:4200/?resetMock` hoặc gọi `resetMockDb()` trong console.
- Dùng backend thật: đặt `useMockApi: false`.
