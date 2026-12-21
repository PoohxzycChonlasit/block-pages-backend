# Block Pages

ระบบจัดหน้าเนื้อหาแบบบล็อก สำหรับสร้าง จัดลำดับ แชร์ และเผยแพร่หน้า

A block-based content workspace with an Express + SQLite API and a small React board.

[ภาษาไทย](#ภาษาไทย) · [English](#english) · [ภาพหน้าจอ / Screenshots](#screenshots) · [React Board](https://block-pages-backend-production.up.railway.app/board/) · [Swagger API](https://block-pages-backend-production.up.railway.app/docs/)

![React Board แสดงรายการหน้าและเนื้อหา Project notes / React board with page navigation and the selected Project notes page](docs/screenshots/03-page-and-blocks.jpg)

## ภาษาไทย

งานหลักคือ Backend API สำหรับจัดการหน้าและบล็อก รองรับการแชร์แบบ Owner, Editor และ Viewer รวมถึงการย้ายบล็อกพร้อมบล็อกลูก ประวัติการแก้ไข และการกู้คืนภายใน 7 วัน ส่วนหน้า React เป็นเดโมสำหรับเข้าสู่ระบบ สร้างหรือเปิดหน้า และเพิ่มบล็อกข้อความ ไม่ได้รวมทุกคำสั่งของ API

**ลองใช้ออนไลน์**

- [React Board](https://block-pages-backend-production.up.railway.app/board/): ใช้บัญชีเดโมที่ได้รับเป็นการส่วนตัว จากนั้นสร้างหน้าและเพิ่มข้อความ
- [Swagger](https://block-pages-backend-production.up.railway.app/docs/): เปิด `POST /login` → กด **Try it out** → ล็อกอิน → คัดลอกค่า `token` ไปใส่ใน **Authorize** โดยไม่ต้องพิมพ์ `Bearer` → ลอง `GET /pages` ถ้าขึ้น `401` ให้ล็อกอินและใส่ token ใหม่

**รันและเทสต์ในเครื่อง:** ใช้ Node.js 24 ขึ้นไปกับ pnpm 11.25.0 แล้วทำตาม [คู่มือ Backend](backend/README.md) เพื่อเตรียม `.env` และบัญชีทดสอบ เปิด React เพิ่มได้ตามขั้นตอนด้านล่าง รัน `pnpm --dir backend test` จากโฟลเดอร์หลักเพื่อเทสต์ API กับฐาน SQLite ชั่วคราว

## English

The backend handles pages, per-page Owner/Editor/Viewer access, nested block moves, revision history, and seven-day recovery. The React board is a small demo for signing in, creating or opening pages, and adding text blocks. Use Swagger to explore the full API.

**Try it online**

- [React Board](https://block-pages-backend-production.up.railway.app/board/): Sign in with a demo account shared privately, create a page, and add a text block.
- [Swagger](https://block-pages-backend-production.up.railway.app/docs/): Open `POST /login`, choose **Try it out**, sign in, paste the returned `token` into **Authorize** without `Bearer`, then run `GET /pages`. If you get `401`, sign in again and replace the token.

**Run and test locally:** Use Node.js 24+ and pnpm 11.25.0. Follow the [backend guide](backend/README.md) to create your local `.env` and seed test accounts. Run `pnpm --dir backend test` from the repository root to exercise the API on a temporary SQLite database.

## Screenshots

ภาพจากเว็บจริงบนฐานข้อมูลจำลอง ไม่แสดงบัญชีหรือข้อมูลส่วนตัว / Captured from the running React app with fictional data and no credentials shown.

### 1. เข้าสู่ระบบ / Sign in

![ฟอร์ม Sign in ช่องอีเมลและรหัสผ่านยังว่าง / Sign-in form with blank email and password fields](docs/screenshots/01-sign-in.jpg)

### 2. บอร์ดที่ยังไม่มีหน้า / Empty workspace

![บอร์ดว่างแสดงช่องตั้งชื่อและปุ่ม Create page / Empty workspace with the page creation form](docs/screenshots/02-empty-workspace.jpg)

### 3. เปิดหน้าและดูบล็อก / Open a page and read blocks

![รายการหน้าทางซ้ายและบล็อกข้อความทางขวา / Page navigation on the left and text content on the right](docs/screenshots/03-page-and-blocks.jpg)

### 4. เพิ่มบล็อกข้อความ / Add a text block

![บอร์ดแสดงข้อความที่บันทึกและสถานะ Text block added / Saved text and the confirmation message](docs/screenshots/04-saved-block.jpg)

## Project guide / คู่มือโปรเจกต์

| Path                       | What is here / เนื้อหา                                                    |
| -------------------------- | ----------------------------------------------------------------------- |
| [`backend/`](backend/)     | Express API, SQLite schema, Swagger, tests / API ฐานข้อมูล เอกสาร และเทสต์ |
| [`frontend/`](frontend/)   | React and Tailwind board / หน้าเดโม React และ Tailwind                   |
| [`TESTING.md`](TESTING.md) | Positive, negative, and boundary cases / เช็กลิสต์กรณีผ่าน ไม่ผ่าน และขอบเขต   |

หลังเปิด Backend ในเครื่องแล้ว ให้รันจากโฟลเดอร์หลัก / After starting the local backend, run from the repository root:

```sh
pnpm --dir frontend install --frozen-lockfile --ignore-scripts
pnpm --dir frontend dev
```

เปิด URL ที่ Vite แสดง ถ้าเปลี่ยนพอร์ต API ให้ปรับ `API_PROXY_TARGET` ตาม [ตัวอย่าง `.env`](frontend/.env.example) / Open the URL printed by Vite. If you change the API port, set `API_PROXY_TARGET` using the [example environment file](frontend/.env.example).

<details>
<summary>Build the hosted board / สร้างไฟล์สำหรับโฮสต์</summary>

Run `pnpm --dir frontend build:board`. The generated bundle in `backend/public/board/` lets the existing backend serve `/board/` without a separate host. Remove only superseded generated assets when replacing the bundle. Keep demo passwords, tokens, `.env` and database files private.

ใช้ `pnpm --dir frontend build:board` เพื่อสร้างไฟล์ที่ Backend เสิร์ฟที่ `/board/` โดยไม่ต้องเพิ่มโฮสต์ เมื่อลงเวอร์ชันใหม่ให้ลบเฉพาะไฟล์ที่ถูกแทนที่ ไม่ใส่รหัสผ่าน token หรือไฟล์ฐานข้อมูลลง GitHub

</details>

Built with AI assistance / พัฒนาโดยใช้ AI ช่วย
