# 🎮 PIXEL MAYHEM – 2D Side-Scrolling Co-op Arcade Shooter

Tựa game bắn súng đi cảnh 2D Pixel Art phong cách Contra kết hợp vật lý hoạt hình hài hước và **Online Co-op 2–4 người thực tế qua WebSocket**, đóng gói sẵn Docker để cắm trực tiếp vào hệ thống **EC2 Gateway**.

## ✨ Tính năng đã hoàn thiện
- **4 Nhân vật vóc dáng & chỉ số hoàn toàn riêng biệt** (+ 3 Skin mở sẵn cho mỗi nhân vật):
  - **THE SKINNY GIANT**: Cao lêu nghêu, nhảy siêu cao, bắn nhanh.
  - **BIG BELLY**: Bụng siêu bự, máu & giáp trâu, đáp đất rung màn hình.
  - **LITTLE TROUBLEMAKER**: Nhỏ con đầu to, hitbox nhỏ, **Double Jump** cực lẹ.
  - **MISS BADASS**: Phong cách chiến đấu cực ngầu, tỷ lệ **Chí Mạng** cao.
- **4 Vũ khí đặc trưng + Special (`K`) + Nâng cấp LV.1→LV.5**:
  - **🫧 BUBBLE BLASTER** → *BUBBLE APOCALYPSE*: Bẫy & nhấc bổng kẻ địch trong bong bóng rồi nổ dây chuyền.
  - **⚡ CRAZY WHIP** → *WHIP STORM*: Roi ma thuật đánh đa mục tiêu + làm kẻ địch xoay mòng mòng.
  - **🌊 SUPER WATER GUN** → *TSUNAMI CHAOS*: Đẩy trượt kẻ địch + gọi sóng thần quét ngang sân.
  - **🚀 MINI MISSILE LAUNCHER** → *BIG BOSS ROCKET*: Tên lửa tầm nhiệt + đại hỏa tiễn tự săn Boss.
- **4 Thế giới & 4 Boss khổng lồ đa pha**:
  - **World 01 – Ancient Egypt** (Boss: *The Pharaoh Destroyer*)
  - **World 02 – Lava Inferno** (Boss: *The Inferno Titan*)
  - **World 03 – Wild Jungle** (Boss: *The Mutant Jungle Beast*)
  - **World 04 – Desert Wasteland** (Boss: *The Mecha Warlord*)
- **🌐 Online Co-op 2–4 người thực tế (WebSocket)**:
  - Tạo phòng riêng lấy **Mã Phòng 4 ký tự**, bạn bè trên máy/tab khác nhập mã để vào chung phòng.
  - Đồng bộ di chuyển, bắn súng, kẻ địch, máu Boss, **cứu đồng đội (`F`)**, và **Siêu Combo Đồng Đội** khi 2–4 người cùng bấm `K`!
- **🔥 Endless Survival Mode** + **Bảng xếp hạng dùng chung toàn Server** (`/api/scores` lưu trong `./data/scores.json`).
- **Môi trường phá hủy được**: Thùng gỗ rơi đồ (HP, Energy, Nâng cấp vũ khí, Xu) & thùng thuốc nổ gây nổ dây chuyền.

---

## 🎮 Điều khiển
- `A / D` hoặc `← / →`: Di chuyển
- `W / Space / ↑`: Nhảy (2 lần với *Little Troublemaker*)
- `S / ↓`: Cúi / Rơi xuyên sàn
- `J`: Bắn / Quất roi
- `K`: Kích hoạt **Special Ability** (khi đủ 100% Energy)
- `Q / E`: Đổi nhanh giữa 4 vũ khí
- `F`: Cứu sống đồng đội bị hạ trong Co-op
- `ESC`: Tạm dừng • Hỗ trợ cả **Gamepad Controller** & nút cảm ứng **Mobile**.

---

## 💻 Chạy thử Local & Test Co-op 2–4 người
```bash
cd /home/dev/projects/pixel-mayhem
docker compose -f docker-compose.local.yml up -d
```
Mở 2–4 tab trình duyệt tại `http://localhost:8083`, bấm **ONLINE CO-OP**, tạo phòng ở tab 1 rồi nhập mã phòng ở các tab còn lại để chơi chung ngay!

---

## 🚀 Triển khai vào EC2 Gateway
```bash
# 1. Đẩy lên repo Git mới, sau đó trên EC2 (cùng cấp gateway/):
git clone <URL_REPO_PIXEL_MAYHEM> pixel-mayhem
cd pixel-mayhem
docker compose up -d

# 2. Chuyển Gateway sang pixel-mayhem (WebSocket hoạt động tự động qua Nginx Upgrade header!)
cd ../gateway
./use.sh pixel-mayhem:80
```
