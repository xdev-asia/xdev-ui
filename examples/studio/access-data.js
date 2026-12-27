// Quyền và vai trò.
const PERM_GROUPS = [
  ["App", [["app:read","Xem app"],["app:run","Chạy app"],["app:create","Tạo app"],["app:update","Sửa app"],["app:publish","Xuất bản app"],["app:delete","Xoá app"],["annotation:write","Soạn câu trả lời định sẵn"],["review:label","Chấm lỗi kết quả AI"]]],
  ["Kho tri thức", [["dataset:read","Xem kho tri thức"],["dataset:ingest","Nạp tài liệu"],["dataset:create","Tạo kho tri thức"],["dataset:update","Sửa kho tri thức"],["dataset:delete","Xoá kho tri thức"],["document:review","Duyệt tài liệu và câu trả lời định sẵn"]]],
  ["Mô hình và công cụ", [["provider:read","Xem nhà cung cấp mô hình"],["provider:manage_credential","Cấu hình nhà cung cấp mô hình"],["tool:read","Xem công cụ"],["tool:manage","Tạo và sửa công cụ"],["egress:manage","Mở đích gửi dữ liệu ra ngoài"]]],
  ["Con người và khoá", [["member:invite","Mời thành viên"],["member:change_role","Đổi vai trò thành viên"],["department:manage","Quản lý phòng ban"],["apikey:create","Tạo khoá API"],["apikey:revoke","Thu hồi khoá API"],["idp:manage","Cấu hình đăng nhập một lần"]]],
  ["Theo dõi", [["log:read","Xem nhật ký chạy"],["conversation:read_log","Đọc hội thoại của người khác"],["audit:read","Đọc nhật ký kiểm toán"],["alert:manage","Cấu hình cảnh báo"]]],
  ["Workspace và dữ liệu", [["quota:manage","Đặt hạn mức"],["agent:policy","Đặt giới hạn agent"],["pii:manage","Đặt mức che dữ liệu cá nhân"],["workspace:assistant","Cấu hình trợ lý quản trị"],["workspace:branding","Đổi tên và logo workspace"],["workspace:storage","Dọn kho lưu trữ"],["workspace:create","Tạo workspace"],["workspace:delete","Xoá workspace"],["memory:admin","Quản trị ghi nhớ của mọi người"],["mobile:manage","Quản lý ứng dụng di động"],["training:export","Tải bộ dữ liệu huấn luyện"],["training:finetune","Gửi lượt huấn luyện ra ngoài"]]]
];
const PERM = Object.fromEntries(PERM_GROUPS.flatMap(([, l]) => l));
// Quyền cấp tay: không vai dựng sẵn nào có, kể cả Chủ sở hữu
const GRANT_ONLY = ["training:export", "training:finetune", "memory:admin"];
const V = ["app:read","app:run","dataset:read","provider:read","tool:read"], O = [...V, "dataset:ingest"];
const E = [...O, "app:create","app:update","app:delete","app:publish","dataset:create","dataset:update","dataset:delete","log:read","annotation:write","review:label"];
const ALL = Object.keys(PERM).filter(p => !GRANT_ONLY.includes(p)), A = ALL.filter(p => !["workspace:delete","idp:manage","agent:policy"].includes(p));
// Năm vai dựng sẵn, xếp từ ít quyền tới nhiều quyền; rank dùng để chặn gán vai cao hơn mình
const ROLES = [
  { id:"VIEWER", name:"Chỉ xem", rank:1, icon:"eye", desc:"Mở và chạy app, không sửa gì.", perms:V },
  { id:"OPERATOR", name:"Vận hành", rank:2, icon:"activity", desc:"Thêm việc nạp tài liệu vào kho.", perms:O },
  { id:"EDITOR", name:"Biên tập", rank:3, icon:"edit", desc:"Dựng app, kho tri thức và xuất bản.", perms:E },
  { id:"ADMIN", name:"Quản trị", rank:4, icon:"shield", desc:"Quản người, khoá, công cụ và dữ liệu.", perms:A },
  { id:"OWNER", name:"Chủ sở hữu", rank:5, icon:"star", desc:"Thêm SSO, giới hạn agent và xoá workspace.", perms:ALL }
];
// Vai tuỳ biến: cộng thêm quyền lên vai dựng sẵn của một người
const CUSTOM = [
  { id:"kiem-toan", name:"Kiểm toán viên", perms:["log:read","audit:read","conversation:read_log"] },
  { id:"huan-luyen", name:"Phụ trách huấn luyện", perms:["log:read","training:export"] }
];
const PEOPLE = [
  { id:"lan", name:"Lan Phạm", role:"OWNER", extra:"", seen:"Đang hoạt động", from:"Tạo workspace", mfa:1, dept:"Ban điều hành", max:3 },
  { id:"minh", name:"Minh Trần", role:"ADMIN", extra:"", seen:"2 giờ trước", from:"Nhóm SSO “Vận hành”", mfa:1, dept:"Vận hành", max:2 },
  { id:"ha", name:"Hà Lê", role:"ADMIN", extra:"", seen:"Hôm qua", from:"Lan Phạm gán ngày 12/11", mfa:1, dept:"Bán hàng", max:2 },
  { id:"quan", name:"Quân Đỗ", role:"EDITOR", extra:"huan-luyen", seen:"3 ngày trước", from:"Lan Phạm gán ngày 02/12", mfa:0, dept:"Pháp chế", max:2 },
  { id:"vy", name:"Vy Ngô", role:"OPERATOR", extra:"", seen:"Hôm nay", from:"Vai mặc định khi được mời", mfa:0, dept:"Bán hàng", max:1 },
  { id:"nga", name:"Nga Bùi", role:"VIEWER", extra:"kiem-toan", seen:"Hôm qua", from:"Minh Trần gán ngày 23/12", mfa:1, dept:"Tài chính", max:1 }
];
const INVITES = [{ email:"bao@example.com", role:"EDITOR", by:"minh", left:"Còn 5 ngày" }];
const ME = "lan";
const LOG = [
  { at:"Hôm nay, 9:05", who:"Lan Phạm", what:"Vai Kiểm toán viên", from:"2 quyền", to:"3 quyền" },
  { at:"23/12, 14:20", who:"Minh Trần", what:"Nga Bùi", from:"Chỉ xem", to:"Chỉ xem, Kiểm toán viên" },
  { at:"02/12, 9:31", who:"Lan Phạm", what:"Quân Đỗ", from:"Vận hành", to:"Biên tập" },
  { at:"12/11, 8:40", who:"Lan Phạm", what:"Hà Lê", from:"Biên tập", to:"Quản trị" }
];
const person = id => PEOPLE.find(p => p.id === id), roleOf = id => ROLES.find(r => r.id === id), who = id => person(id)?.name || id;
