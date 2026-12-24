export const STATUS_KINDS = ["offline", "401", "403", "404", "429", "500", "503", "504"] as const;
export type StatusKind = (typeof STATUS_KINDS)[number];

export interface StatusPageLabels {
  /** The three places in the picture. */
  you: string;
  system: string;
  page: string;
  /** Before the status code. */
  code: string;
  /** Before the request number. */
  reference: string;
  /** Before the time. */
  time: string;
  /** Copy button of the request number. */
  copy: string;
  copied: string;
}

export interface StatusPageCopy {
  labels: StatusPageLabels;
  text: Record<StatusKind, { title: string; hint: string }>;
}

/** Ready texts. A hint claims nothing the page cannot know: not that data was saved, not when the system is back. */
export const statusPageCopy: Record<"en" | "vi", StatusPageCopy> = {
  en: {
    labels: { you: "You", system: "System", page: "Page", code: "Error code", reference: "Request ID", time: "Time", copy: "Copy", copied: "Copied" },
    text: {
      offline: { title: "You are offline", hint: "Check the Wi-Fi or the network cable, then try again." },
      "401": { title: "Sign in to open this page", hint: "You are not signed in, or your session has ended." },
      "403": { title: "You do not have access to this page", hint: "Your account works, but this page needs a permission it does not have. Ask your administrator for access and send them this page's address." },
      "404": { title: "This page does not exist", hint: "The address may be mistyped, or the page was moved or deleted." },
      "429": { title: "Too many requests", hint: "The system is not taking more requests from you for now. Wait a minute, then try again." },
      "500": { title: "The system has a problem", hint: "The fault is on our side, not yours. Try again in a few minutes. If it goes on, send the details below to support." },
      "503": { title: "The system is down for maintenance", hint: "You can open this page again when the work is done." },
      "504": { title: "The system took too long to answer", hint: "Your last action may still have gone through. Check before you send it again." },
    },
  },
  vi: {
    labels: { you: "Bạn", system: "Hệ thống", page: "Trang", code: "Mã lỗi", reference: "Mã yêu cầu", time: "Thời điểm", copy: "Sao chép", copied: "Đã chép" },
    text: {
      offline: { title: "Thiết bị đang mất mạng", hint: "Kiểm tra Wi-Fi hoặc dây mạng, rồi thử lại." },
      "401": { title: "Đăng nhập để mở trang này", hint: "Bạn chưa đăng nhập, hoặc phiên đăng nhập đã hết hạn." },
      "403": { title: "Bạn chưa có quyền mở trang này", hint: "Tài khoản của bạn vẫn dùng được, nhưng trang này cần thêm quyền. Hãy nhờ quản trị viên cấp quyền và gửi kèm địa chỉ trang." },
      "404": { title: "Trang này không tồn tại", hint: "Địa chỉ có thể bị gõ sai, hoặc trang đã được chuyển đi hay xóa." },
      "429": { title: "Bạn gửi quá nhiều yêu cầu", hint: "Hệ thống tạm thời không nhận thêm yêu cầu từ bạn. Chờ một phút rồi thử lại." },
      "500": { title: "Hệ thống đang gặp lỗi", hint: "Lỗi nằm ở phía hệ thống, không phải do bạn. Thử lại sau ít phút. Nếu vẫn lỗi, gửi thông tin bên dưới cho bộ phận hỗ trợ." },
      "503": { title: "Hệ thống đang bảo trì", hint: "Bạn mở lại được trang này khi bảo trì xong." },
      "504": { title: "Hệ thống phản hồi quá chậm", hint: "Thao tác vừa rồi có thể vẫn đã được ghi nhận. Hãy kiểm tra trước khi gửi lại." },
    },
  },
};
