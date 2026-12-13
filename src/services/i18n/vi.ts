import type { en } from "./en"

export const vi: typeof en = {
  auth: {
    name: "Họ và tên",
    email: "Email",
    password: "Mật khẩu",
    invalidEmail: "Nhập địa chỉ email hợp lệ.",
    nameRequired: "Nhập họ và tên.",
    passwordMinimum: "Mật khẩu phải có ít nhất %{minimum} ký tự.",
    submitting: "Đang gửi…",
    haveAccount: "Đã có tài khoản?",
    needAccount: "Chưa có tài khoản?",
    unexpectedError: "Không thể gửi yêu cầu. Vui lòng thử lại.",
  },
  fields: {
    showPassword: "Hiện mật khẩu",
    hidePassword: "Ẩn mật khẩu",
  },
  pages: {
    signIn: "Đăng nhập",
    signUp: "Đăng ký",
    todos: "Công việc",
    newTodo: "Tạo công việc",
    todoDetails: "Chi tiết công việc",
    categories: "Danh mục",
    profile: "Hồ sơ",
  },
  errors: {
    notFound: {
      title: "404 · Không tìm thấy trang",
      description: "Trang bạn đang tìm không tồn tại.",
    },
    server: {
      title: "500 · Đã xảy ra lỗi",
      description: "Không thể hiển thị trang này.",
    },
    backHome: "Về trang chủ",
    retry: "Thử lại",
  },
  api: {
    unexpectedResponse: "Máy chủ trả về phản hồi không hợp lệ.",
    timeout: "Yêu cầu đã hết thời gian chờ.",
    unreachable: "Không thể kết nối với máy chủ.",
    requestFailed: "Yêu cầu thất bại (HTTP %{status}).",
  },
}
