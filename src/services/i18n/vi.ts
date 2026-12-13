import type { en } from "./en"

export const vi: typeof en = {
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
