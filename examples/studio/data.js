// Dữ liệu mẫu dùng chung.
const MENU = {
  main: [
    ["", [["home","Trang chủ","home"]]],
    ["Xây dựng", [["apps","Studio","layers","app:read"],["agents","Agent","bot","app:read"],["datasets","Tri thức","book","dataset:read"],["media","Thư viện media","image","app:read"],["model-provider","Tích hợp","plug","provider:read"],["mcp-builder","MCP Builder","wrench","tool:read"]]],
    ["Theo dõi", [["monitoring","Vận hành","activity","app:read"],["reviews","Rà soát AI","list-checks","review:label"]]],
    ["Quản trị", [["memories","Ghi nhớ","bookmark","member:change_role"],["mobile-app","Ứng dụng di động","monitor","mobile:manage"]]]
  ],
  settings: [
    ["Chung", [["workspace","Workspace","sliders"],["api-keys","Khoá API","key","apikey:create"],["branding","Thương hiệu","palette","workspace:branding"],["storage","Kho lưu trữ","archive","workspace:storage"],["alerts","Cảnh báo","bell","alert:manage"]]],
    ["Người dùng", [["members","Thành viên","accounts"],["roles","Vai trò","list-checks","member:change_role"],["identity","Đăng nhập một lần (SSO)","shield","idp:manage"]]],
    ["AI", [["assistant","Trợ lý quản trị","chat","workspace:assistant"],["agent-policy","Giới hạn agent","bot","app:read"],["skills","Skill","sparkle","app:read"],["training","Huấn luyện","layers","log:read"]]],
    ["Dữ liệu", [["data-protection","Dữ liệu nhạy cảm","lock","pii:manage"],["external-knowledge","Kho tri thức ngoài","book","egress:manage"]]]
  ],
  // Quản trị hệ thống: chỉ super admin, không phụ thuộc vai trò trong workspace
  admin: [
    ["", [["admin-health","Tình trạng hệ thống","activity"]]],
    ["Tổ chức và người dùng", [["admin-tenants","Tổ chức","building"],["admin-users","Người dùng","accounts"]]],
    ["Cấu hình", [["admin-runtime","Thiết lập toàn hệ thống","sliders"],["admin-flags","Tính năng đang bật","list-checks"],["admin-env","Biến môi trường","code"]]],
    ["Hạ tầng", [["admin-network","Mạng và kết nối ra ngoài","globe"],["admin-agents","Máy sinh media","image"]]]
  ]
};
// Các trang con của Tích hợp, hiện thành tab ở đầu mỗi trang
const INTEGRATIONS = [["model-provider","Nhà cung cấp mô hình"],["tools","Công cụ"],["data-source","Nguồn dữ liệu"],["trigger","Điểm kích hoạt"],["publishing","Tài khoản đăng bài"],["messaging","Nhắn tin"],["extension","API mở rộng"],["egress","Đích được phép"]];
const NOW = { day: 26, month: 12, year: 2026, days: 31, time: "10:40", week: "Thứ Bảy" };
const WORKSPACES = [["acme","Acme Studio","A"],["ban-hang","Phòng Bán hàng","B"],["thu-nghiem","Thử nghiệm","T"]];
// Mức nhạy cảm của dữ liệu: [tên, được gửi ra nhà cung cấp ngoài]
const LEVELS = [["Công khai", 1], ["Nội bộ", 1], ["Có quy định ràng buộc", 0], ["Hạn chế", 0]];
const APP_TYPES = { workflow: ["Workflow","workflow"], chatflow: ["Chatflow","branch"], chatbot: ["Chatbot","chat"], agent: ["Agent","bot"], text: ["Sinh văn bản","file-text"] };
// runs = lượt mỗi ngày trong 7 ngày (20 tới 26/12, hôm nay tới 10:40); fail = lượt lỗi 7 ngày; cost = US$ từ đầu tháng
const APPS = [
  { id:"hop-dong", name:"Tra cứu hợp đồng", type:"chatbot", hue:262, by:"lan", st:"on", ver:14, up:"2 giờ trước", level:2, model:"gpt-oss-120b", kb:["hop-dong"], tags:["Pháp chế"], desc:"Hỏi đáp trên kho hợp đồng, có trích dẫn trang.", runs:[2410,3620,3940,4180,4420,4790,1130], fail:38, cost:256.4, like:94 },
  { id:"khach-hang", name:"Trả lời khách hàng", type:"chatflow", hue:45, by:"ha", st:"on", ver:21, up:"3 ngày trước", level:1, model:"claude-haiku", kb:["san-pham","chinh-sach"], tags:["Bán hàng"], desc:"Trả lời câu hỏi trên website, chuyển người khi cần.", runs:[3510,3880,4090,3820,4010,3930,1190], fail:51, cost:158.1, like:91 },
  { id:"cuoc-hop", name:"Tóm tắt cuộc họp", type:"workflow", hue:165, by:"minh", st:"on", ver:8, up:"Hôm qua", level:1, model:"gpt-oss-120b", kb:[], tags:["Nội bộ"], desc:"Nhận bản ghi âm, trả biên bản và việc cần làm.", runs:[620,2980,3110,3290,3180,3420,310], fail:12, cost:167.2, like:96 },
  { id:"email", name:"Phân loại email", type:"workflow", hue:20, by:"minh", st:"on", ver:6, up:"Sáng nay", level:1, model:"claude-haiku", kb:[], tags:["Vận hành"], desc:"Gắn nhãn và chuyển thư tới đúng nhóm.", runs:[1480,2190,2310,2240,2260,2230,412], fail:1904, cost:49.6, like:0 },
  { id:"bao-cao", name:"Soạn báo cáo tuần", type:"text", hue:320, by:"quan", st:"on", ver:3, up:"21/12", level:1, model:"gpt-oss-120b", kb:["quy-trinh"], tags:["Nội bộ"], desc:"Gom số liệu và viết bản nháp báo cáo.", runs:[180,1390,310,420,380,860,94], fail:4, cost:74.8, like:88 },
  { id:"dieu-phoi", name:"Điều phối yêu cầu", type:"agent", hue:290, by:"lan", st:"on", ver:4, up:"23/12", level:1, model:"claude-sonnet", kb:["quy-trinh"], tags:["Vận hành"], role:"Điều phối", desc:"Đọc yêu cầu, giao cho agent phù hợp.", runs:[210,640,710,690,720,745,160], fail:9, cost:88.3, like:90 },
  { id:"tra-kho", name:"Tra tồn kho", type:"agent", hue:120, by:"ha", st:"on", ver:2, up:"19/12", level:1, model:"claude-haiku", kb:["san-pham"], tags:["Bán hàng"], role:"Tra cứu", desc:"Gọi hệ thống kho để trả số tồn.", runs:[90,310,330,295,340,322,71], fail:2, cost:11.9, like:0 },
  { id:"soat-hop-dong", name:"Soát điều khoản", type:"agent", hue:240, by:"quan", st:"draft", ver:0, up:"24/12", level:2, model:"gpt-oss-120b", kb:["hop-dong"], tags:["Pháp chế"], role:"Kiểm tra", desc:"So điều khoản với mẫu chuẩn, chỉ ra chỗ lệch.", runs:[0,0,0,0,0,0,0], fail:0, cost:0, like:0 },
  { id:"dich", name:"Dịch tài liệu", type:"text", hue:210, by:"quan", st:"draft", ver:0, up:"24/12", level:0, model:"gpt-oss-120b", kb:[], tags:[], desc:"Dịch Anh sang Việt, giữ nguyên định dạng.", runs:[0,0,0,0,0,0,0], fail:0, cost:0, like:0 },
  { id:"tuyen-dung", name:"Lọc hồ sơ tuyển dụng", type:"workflow", hue:75, by:"ha", st:"on", ver:2, up:"18/09", level:2, model:"gpt-oss-120b", kb:[], tags:["Nhân sự"], desc:"Đọc hồ sơ và so với mô tả công việc.", runs:[0,0,0,0,0,0,0], fail:0, cost:0, like:0 }
];
let BUDGET = 900; // hạn mức US$ mỗi tháng của workspace
const app = id => APPS.find(a => a.id === id);
// Lượt mỗi ngày của cả workspace, 13 tới 26/12. Bảy ngày cuối cộng từ các ứng dụng.
const RUNS_BY_DAY = [9310,14620,14890,15240,15110,15480,9870, ...APPS[0].runs.map((_, i) => APPS.reduce((t, a) => t + a.runs[i], 0))];
const DATASETS = [
  { id:"hop-dong", name:"Hợp đồng", icon:"file-text", desc:"Hợp đồng và phụ lục đã ký.", docs:412, words:3860000, level:2, mode:"Chất lượng cao", src:"Tải lên", up:"2 giờ trước", by:"lan" },
  { id:"san-pham", name:"Sản phẩm", icon:"package", desc:"Mô tả, giá và hướng dẫn dùng.", docs:186, words:742000, level:0, mode:"Chất lượng cao", src:"Website", up:"Hôm qua", by:"ha" },
  { id:"chinh-sach", name:"Chính sách bán hàng", icon:"shield", desc:"Đổi trả, bảo hành, giao hàng.", docs:24, words:58000, level:1, mode:"Tiết kiệm", src:"Tải lên", up:"20/12", by:"ha" },
  { id:"quy-trinh", name:"Quy trình nội bộ", icon:"list-checks", desc:"Quy trình của các phòng ban.", docs:97, words:415000, level:1, mode:"Chất lượng cao", src:"Google Drive", up:"3 ngày trước", by:"minh" },
  { id:"ho-tro", name:"Câu hỏi hỗ trợ", icon:"help", desc:"Kho ngoài, đọc qua API.", docs:0, words:0, level:1, mode:"Kho ngoài", src:"API", up:"15/12", by:"minh" }
];
// Model: [id, nhà cung cấp, loại, nội bộ, giá vào, giá ra (US$/1 triệu token), gọi được tool]
const PROVIDERS = [
  { id:"noi-bo", name:"vLLM nội bộ", url:"https://llm.example.com/v1", inside:1, keys:1, ok:1 },
  { id:"anthropic", name:"Anthropic", url:"https://api.anthropic.com", inside:0, keys:2, ok:1 },
  { id:"openai", name:"OpenAI", url:"https://api.openai.com/v1", inside:0, keys:1, ok:0 }
];
const MODELS = [
  { id:"gpt-oss-120b", prov:"noi-bo", kind:"LLM", in:.2, out:.6, tool:1, share:61 },
  { id:"bge-m3", prov:"noi-bo", kind:"Embedding", in:.02, out:0, tool:0, share:6 },
  { id:"bge-reranker", prov:"noi-bo", kind:"Rerank", in:.02, out:0, tool:0, share:3 },
  { id:"claude-sonnet", prov:"anthropic", kind:"LLM", in:3, out:15, tool:1, share:11 },
  { id:"claude-haiku", prov:"anthropic", kind:"LLM", in:1, out:5, tool:1, share:19 },
  { id:"whisper", prov:"openai", kind:"Chuyển giọng nói", in:0, out:0, tool:0, share:0 }
];
// 42 lượt chạy gần nhất
const RUNS = Array.from({ length: 42 }, (_, i) => {
  const a = APPS[[0,1,2,3,1,0,5,2,4,3][i % 10]], st = i < 2 ? "run" : a.id === "email" ? "err" : "done", m = 640 - i * 7 - (i % 3), s = st === "err" ? 30 : 2.1 + (i * 37 % 61) / 10;
  return { id: "r-" + (48210 - i), app: a, st, who: ["Website","Khoá mobile","Lan Phạm","Website","Lịch chạy","Telegram"][i % 6], at: `${m / 60 | 0}:${String(m % 60).padStart(2, "0")}`, s, tok: st === "done" ? 1800 + (i * 733) % 5200 : 0 };
});
