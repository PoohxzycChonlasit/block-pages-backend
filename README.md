# Block Pages

ระบบจัดหน้าเนื้อหาแบบบล็อก สำหรับสร้าง จัดลำดับ แชร์ และเผยแพร่หน้า

A block-based content workspace with an Express + SQLite API and a small React board.

[ภาษาไทย](#ภาษาไทย) · [English](#english) · [ภาพหน้าจอ / Screenshots](#screenshots) · [React Board](https://block-pages-backend-production.up.railway.app/board/) · [Swagger API](https://block-pages-backend-production.up.railway.app/docs/)

![React Board แสดงรายการหน้าและเนื้อหา Project notes / React board with page navigation and the selected Project notes page](docs/screenshots/09-board-blocks.jpg)

## ภาษาไทย

งานหลักคือ Backend API สำหรับจัดการหน้าและบล็อก รองรับการแชร์แบบ Owner, Editor และ Viewer รวมถึงการย้ายบล็อกพร้อมบล็อกลูก ประวัติการแก้ไข และการกู้คืนภายใน 7 วัน หน้า React ทำงานตามข้อหลักได้: สมัครและจัดการบัญชี สร้าง แชร์และเผยแพร่หน้า จัดการบล็อก 6 ชนิด อัปโหลดรูป ค้นหา และดูประวัติการแก้ไข

**ลองใช้ออนไลน์**

- [React Board](https://block-pages-backend-production.up.railway.app/board/): ใช้บัญชีเดโมที่ได้รับเป็นการส่วนตัว จากนั้นสร้างหน้าและเพิ่มข้อความ
- [Swagger](https://block-pages-backend-production.up.railway.app/docs/): เปิด `POST /login` → กด **Try it out** → ล็อกอิน → คัดลอกค่า `token` ไปใส่ใน **Authorize** โดยไม่ต้องพิมพ์ `Bearer` → ลอง `GET /pages` ถ้าขึ้น `401` ให้ล็อกอินและใส่ token ใหม่

**รันและเทสต์ในเครื่อง:** ใช้ Node.js 24 ขึ้นไปกับ pnpm 11.25.0 แล้วทำตาม [คู่มือ Backend](backend/README.md) เพื่อเตรียม `.env` และบัญชีทดสอบ เปิด React เพิ่มได้ตามขั้นตอนด้านล่าง รัน `pnpm --dir backend test` จากโฟลเดอร์หลักเพื่อเทสต์ API กับฐาน SQLite ชั่วคราว

## English

The backend handles pages, per-page Owner/Editor/Viewer access, nested block moves, revision history, and seven-day recovery. The React board covers account registration and administration, page management, sharing, all six block types, uploads, search, and revisions. Swagger is available for direct API checks.

**Try it online**

- [React Board](https://block-pages-backend-production.up.railway.app/board/): Sign in with a demo account shared privately, create a page, and add a text block.
- [Swagger](https://block-pages-backend-production.up.railway.app/docs/): Open `POST /login`, choose **Try it out**, sign in, paste the returned `token` into **Authorize** without `Bearer`, then run `GET /pages`. If you get `401`, sign in again and replace the token.

**Run and test locally:** Use Node.js 24+ and pnpm 11.25.0. Follow the [backend guide](backend/README.md) to create your local `.env` and seed test accounts. Run `pnpm --dir backend test` from the repository root to exercise the API on a temporary SQLite database.

## เริ่มใช้งาน / Quick start

1. เปิดหน้าเดิมจาก **Pages** หรือพิมพ์ชื่อแล้วกด **Create page** หน้าใหม่จะเป็นส่วนตัวและยังไม่มีเนื้อหา
2. ใช้ปุ่มเริ่มต้นบนหน้าเปล่า หรือกด **New block** เพื่อเลือก Heading, Text, Post, Image, Checklist หรือ Toggle section
3. ใช้ **Block actions** เพื่อแก้ไข ย้าย ลบ หรือดูประวัติ ใช้ **Recently deleted** เพื่อกู้คืนภายใน 7 วัน
4. เจ้าของหน้าใช้ **Share page** เพื่อให้สิทธิ์ Editor หรือ Viewer หรือเลือกเผยแพร่หน้าแบบอ่านอย่างเดียวเมื่อพร้อม

Open a page from **Pages**, or choose **Create page** to create a private, blank page. Use the empty-page shortcuts or **New block** to add content. **Block actions** opens editing, movement, deletion, and history; **Recently deleted** restores blocks for up to seven days. Page owners can share with an Editor or Viewer or publish a read-only link.

บนมือถือ กด **Pages** เพื่อสลับหน้า เมนูจะพับเมื่อเปิดหน้าแล้ว ใช้ **Search workspace** เพื่อค้นหา และ **Account** เพื่อออกจากระบบหรือจัดการผู้ใช้ บนคอมรายการหน้าจะแสดงค้างไว้

On a phone, tap **Pages** to switch pages; it closes after a page opens. Use **Search workspace** to search, and **Account** for sign-out or administration. On desktop, the page list stays visible.

The board uses the existing API for all of these workflows. Swagger remains the place to try API requests directly; the health endpoint is for service monitoring, not a board action.

## Screenshots

ภาพประกอบจากเวอร์ชันก่อนปรับเลย์เอาต์ ใช้อ้างอิงขั้นตอนเดิม / Workflow captures from before the responsive layout update.

ภาพจากหน้า React จริงในฐานข้อมูลทดสอบ ใช้บัญชีและข้อมูลสมมติเท่านั้น / Captured from the running React app with fictional accounts and content.

| หน้าจอ / Screen                                                                        | สิ่งที่ลองได้ / Workflow                                                                                        |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [เข้าสู่ระบบ / Sign in](docs/screenshots/01-sign-in.jpg)                                 | ล็อกอินและรับข้อความแจ้งเมื่อยังไม่เปิดบัญชี / Sign in and see activation feedback                                     |
| [สมัครสมาชิก / Register](docs/screenshots/05-register.jpg)                              | สมัครและรอ Super Admin เปิดใช้ / Register and wait for approval                                               |
| [จัดการผู้ใช้ / Manage users](docs/screenshots/06-admin.jpg)                              | เปิดใช้ แก้ไข ปิดใช้ หรือลบบัญชี / Activate, edit, deactivate, or delete accounts                                  |
| [หน้ารวม / Workspace](docs/screenshots/09-board-blocks.jpg)                            | สร้างและเปิดหน้า เพิ่มบล็อก และดูรูป / Open pages, add blocks, and view images                                     |
| [จัดการและแชร์หน้า / Page settings and sharing](docs/screenshots/07-page-management.jpg) | เปลี่ยนชื่อ แชร์สิทธิ์ และเผยแพร่ / Rename, share roles, and publish                                                |
| [อัปโหลดรูป / Image upload](docs/screenshots/08-image-upload.jpg)                       | เลือกไฟล์หรือแปะรูป พร้อม alt text และ caption / Choose a file or paste an image and add alt text and a caption |
| [จัดการบล็อก / Block actions](docs/screenshots/10-block-operations.jpg)                 | แก้ ย้าย ลบ ดูประวัติ และกู้ผ่าน Recently deleted / Edit, move, delete, inspect revisions, and restore             |
| [ค้นหา / Search](docs/screenshots/11-search.jpg)                                       | ค้นเฉพาะหน้าที่เข้าถึงได้ / Find blocks within accessible pages                                                   |
| [หน้าสาธารณะ / Public read-only view](docs/screenshots/12-public-view.jpg)             | เปิดอ่านโดยไม่ต้องล็อกอิน / Read a published page without signing in                                             |

### เพิ่มรูป / Add an image

ในหน้าที่แก้ไขได้ ให้กด **New block → Image** เลือกไฟล์ JPEG, PNG หรือ WebP ไม่เกิน 5 MiB หรือแปะรูปจากคลิปบอร์ด ใส่คำอธิบาย จากนั้นกด **Upload image** รูปจะแสดงในหน้านั้นทันที

On an editable page, select **New block → Image**. Choose a JPEG, PNG, or WebP file up to 5 MiB, or paste an image from your clipboard. Add alt text and a caption, then select **Upload image**.

![ฟอร์มอัปโหลดรูปพร้อมช่องเลือกไฟล์และแปะรูป / React image form with file picker and clipboard paste](docs/screenshots/08-image-upload.jpg)

![หน้าที่เผยแพร่แสดงรูปและอ่านอย่างเดียว / Public read-only React page displaying an image](docs/screenshots/12-public-view.jpg)

## Project guide / คู่มือโปรเจกต์

| Path                       | What is here / เนื้อหา                                                    |
| -------------------------- | ----------------------------------------------------------------------- |
| [`backend/`](backend/)     | Express API, SQLite schema, Swagger, tests / API ฐานข้อมูล เอกสาร และเทสต์ |
| [`frontend/`](frontend/)   | React and Tailwind workspace / หน้าเวิร์กสเปซ React และ Tailwind           |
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
