# Block Pages

พื้นที่ทำงานสำหรับสร้างและแชร์หน้าแบบบล็อก ใช้ React + Tailwind เชื่อมกับ Express + SQLite

A block-based workspace for creating, organizing, and sharing pages. The React board uses the existing Express + SQLite API.

[คู่มือหน้าเว็บ / Frontend guide](frontend/README.md) · [คู่มือ API / Backend guide](backend/README.md) · [กรณีทดสอบ / Test cases](TESTING.md)

[React Board](https://block-pages-backend-production.up.railway.app/board/) · [Swagger API](https://block-pages-backend-production.up.railway.app/docs/)

## หน้าจอ / Screenshots

เดสก์ท็อปและมือถือจากแอปเวอร์ชันล่าสุดที่ตรวจในเครื่อง ใช้ข้อมูลตัวอย่าง / Current local build on desktop and mobile, with sample data.

![กระดานบนเดสก์ท็อป / Desktop board](docs/screenshots/13-board-desktop.jpg)

| กระดานมือถือ / Mobile board | เพิ่มรูปบนมือถือ / Mobile image editor |
| --- | --- |
| ![กระดานมือถือ / Mobile board](docs/screenshots/14-board-mobile.jpg) | ![เพิ่มรูปมือถือ / Mobile image editor](docs/screenshots/15-image-mobile.jpg) |

## เริ่มใช้งาน / Quick start

- **TH:** ลงชื่อเข้าใช้ สร้างหน้าส่วนตัว แล้วเพิ่ม Heading, Text, Post, Image, Checklist หรือ Toggle section เจ้าของแชร์ให้ Editor หรือ Viewer ได้ หรือเผยแพร่ลิงก์อ่านอย่างเดียว
- **EN:** Sign in, create a private page, and add any of the six block types. Owners can share with Editors or Viewers or publish a read-only link.

สำหรับการรันในเครื่อง ให้ใช้ Node.js 24+ กับ pnpm 11.25.0 แล้วตั้งค่าและเปิด API ตาม [คู่มือ Backend](backend/README.md) ก่อน จากนั้นรันจากโฟลเดอร์หลัก / For local use, set up and start the API first, then run from the repository root:

```sh
pnpm --dir frontend install --frozen-lockfile --ignore-scripts
pnpm --dir frontend dev
```

**Swagger:** `POST /login` → **Try it out** → คัดลอก `token` ที่ได้ลง **Authorize** โดยไม่เติม `Bearer` → ลอง `GET /pages` หากได้ `401` ให้เข้าสู่ระบบอีกครั้ง / Sign in, copy the returned `token` into **Authorize** without a `Bearer` prefix, then try `GET /pages`. Sign in again if the token no longer works.

## โครงสร้าง / Project map

| Path | หน้าที่ / Purpose |
| --- | --- |
| [`backend/`](backend/) | Express API, SQLite schema, Swagger, integration tests |
| [`frontend/`](frontend/) | React board, Tailwind styles, Vite config |
| [`TESTING.md`](TESTING.md) | Positive, negative and boundary cases |

<details>
<summary>ภาพเวิร์กโฟลว์เดิม / Earlier workflow gallery</summary>

ภาพเวิร์กโฟลว์จากเลย์เอาต์ก่อนหน้า / Workflow captures from before the responsive layout update.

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

</details>

Built with AI assistance / พัฒนาด้วย AI ช่วย
