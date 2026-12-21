# Block Pages frontend

คู่มือ React board สำหรับผู้ใช้และคนรีวิวโค้ด / React board guide for users and code reviewers.

[ภาพล่าสุด / Latest screenshots](../README.md#หน้าจอ--screenshots) · [Backend API](../backend/README.md) · [Test cases](../TESTING.md)

## การใช้งาน / Using the board

| งาน / Task | ไทย | English |
| --- | --- | --- |
| บัญชี / Account | สมัครบัญชีแล้วรอ Super Admin เปิดใช้งาน ก่อนลงชื่อเข้าใช้ | Register, wait for a Super Admin to activate your account, then sign in. |
| นำทาง / Navigation | เดสก์ท็อปแสดงรายการหน้าไว้ด้านข้าง มือถือกด **Pages** เพื่อสลับหน้า เมนูปิดหลังเลือก ใช้ **Search workspace** และ **Account** สำหรับค้นหาและจัดการบัญชี | Desktop keeps the page list beside the content. On a phone, tap **Pages** to switch pages; the list closes after selection. Use **Search workspace** and **Account** for search and account actions. |
| สร้างหน้า / Create | กด **Create page** เพื่อสร้างหน้าส่วนตัว แล้วเลือก **New block** หรือปุ่มลัดบนหน้าว่าง | **Create page** starts a private page. Use **New block** or a shortcut on the empty page. |
| จัดการบล็อก / Block actions | แก้ไข ย้าย ลบ หรือดูประวัติผ่านเมนูบล็อก ใช้ **Recently deleted** เพื่อกู้คืนภายใน 7 วัน | Open **Block actions** to edit, move, delete, or inspect revisions. Use **Recently deleted** to restore within seven days. |
| แชร์ / Share | Owner จัดการสิทธิ์และเผยแพร่ได้ Editor แก้เนื้อหาได้ Viewer อ่านได้ Super Admin จัดการบัญชีและหน้าทั้งระบบ | Owners manage sharing and publishing. Editors can edit content and Viewers can read. Super Admin has workspace-wide account and page management access. |
| เผยแพร่ / Publish | เจ้าของเปิดลิงก์อ่านอย่างเดียวได้ ลองเปิดในหน้าต่างไม่ระบุตัวตนเพื่อดูแบบผู้เยี่ยมชม ถ้าต้องการเก็บเนื้อหาเป็นส่วนตัว อย่ากด Publish | Owners can publish a read-only link. Open it in a private browser window to preview the anonymous experience. Do not publish the page if its content should remain private. |
| รีเฟรช / Refresh | ข้อมูลล็อกอินเก็บในหน่วยความจำของหน้าเว็บ รีเฟรชแล้วต้องล็อกอินใหม่ การรีเฟรชไม่ลบสิ่งที่บันทึกแล้ว หน้าและรูปอยู่ในฐานข้อมูลฝั่ง Backend ไม่ได้อัปขึ้น GitHub | The frontend keeps sign-in state in memory. A refresh requires signing in again; it does not delete changes already saved to the API. Pages and uploaded images live in the backend database, not in GitHub. |

## บล็อก 6 ชนิด / Six block types

| Type | ใช้สำหรับ / Use |
| --- | --- |
| Heading | หัวข้อ / Section title |
| Text | ข้อความสั้น / Plain text |
| Post | เนื้อหาแบบโพสต์ / Post content |
| Image | รูป พร้อมข้อความทางเลือกหรือคำบรรยาย / Image with alt text or a caption |
| Checklist | รายการที่ติ๊กเสร็จได้ / Items you can check off |
| Toggle section | กลุ่มบล็อกที่พับและขยายได้ / Collapsible group for nested blocks |

### เพิ่มรูป / Image input

1. เปิดหน้าที่มีสิทธิ์แก้ไข แล้วเลือก **New block → Image** / Open an editable page and choose **New block → Image**.
2. เลือกไฟล์ JPEG, PNG หรือ WebP ขนาดไม่เกิน 5 MiB หรือวางข้อมูลรูปจริงลงช่อง **Or paste an image** ไม่ใช่ URL หรือข้อความ / Choose a JPEG, PNG, or WebP up to 5 MiB, or paste actual image data into **Or paste an image**; a URL or plain text is not an image payload.
3. เพิ่ม alt text ที่อธิบายรูปและคำบรรยายตามต้องการ แล้วกด **Upload image** / Add descriptive alt text and a caption as appropriate, then select **Upload image**.

หน้าฟอร์มมีตัวเลือกทั้งสองแบบ แต่ภาพหน้าจอแสดงสถานะ UI เท่านั้น ไม่ยืนยันการวางภาพจากคลิปบอร์ดจริงผ่านทุกระบบหรือทุกแป้นพิมพ์มือถือ / The form offers both paths. A screenshot verifies the UI state, not a successful native paste on every OS or mobile keyboard.

## รันและสร้างไฟล์ / Run and build

ใช้ Node.js 24+ และ pnpm 11.25.0 เปิด API ตาม [คู่มือ Backend](../backend/README.md) แล้วรันจากโฟลเดอร์หลัก / Use Node.js 24+ and pnpm 11.25.0. Start the API according to the backend guide, then run from the repository root:

```sh
pnpm --dir frontend install --frozen-lockfile --ignore-scripts
pnpm --dir frontend dev
pnpm --dir frontend build
```

- **Dev:** เปิด URL ที่ Vite พิมพ์ในเทอร์มินัล หาก API ไม่ได้อยู่ที่ `http://127.0.0.1:3000` ให้ตั้ง `API_PROXY_TARGET` ตาม [ตัวอย่าง](.env.example) / Open the URL printed by Vite. Set `API_PROXY_TARGET` if using a different backend address. Vite forwards `/api` requests and strips that prefix before reaching Express.
- **Preview:** `pnpm --dir frontend preview` เสิร์ฟไฟล์จากการ build ในเครื่อง โดย API ยังต้องทำงาน / previews the local build and still requires a running API.
- **Hosted board:** `pnpm --dir frontend build:board` สร้างไฟล์ที่ `backend/public/board/` ให้ Express เสิร์ฟที่ `/board/` และเรียก API ต้นทางเดียวกัน ไม่ใช่คำสั่ง deploy / builds into `backend/public/board/` for Express to serve at `/board/` with same-origin API requests. It does not deploy.
- เก็บ `.env`, token, รหัสผ่าน และฐานข้อมูลไว้เป็นส่วนตัว / Do not publish environment files, tokens, passwords, or database files.

## อ่านโค้ดจากตรงไหน / Where to start reviewing

| File or folder | หน้าที่ / Responsibility |
| --- | --- |
| [`src/main.jsx`](src/main.jsx) → [`src/App.jsx`](src/App.jsx) | จุดเริ่ม → เลือก Sign in, Register, Board, Admin หรือ Public view / Entry point and top-level view selection |
| [`src/auth/`](src/auth/) | สมัคร ล็อกอิน และจัดการบัญชี / Registration, sign-in, account administration |
| [`src/board/Board.jsx`](src/board/Board.jsx) | ประสานรายการหน้า หน้าที่เลือก และการนำทาง / Workspace state and navigation |
| [`src/board/`](src/board/) | หน้า การแชร์ การค้นหา และหน้าอ่านสาธารณะ / Page UI, sharing, search and public view |
| [`src/board/blocks/`](src/board/blocks/) | ฟอร์มบล็อก การวางตำแหน่ง และการย้าย / Block fields, placement and movement |
| [`src/shared/api.js`](src/shared/api.js) | เรียก API จัดการ token และข้อความผิดพลาด / API requests, token headers and error messages |

## หลักฐานและขอบเขต / Verification and limits

- เวอร์ชันหน้าจอ `6b55d5f`: ตรวจเดสก์ท็อปบน Edge และจอแคบ 320/390 พิกเซลด้วยเบราว์เซอร์ทดสอบแยก โดยลองเปิดหน้า ค้นหา เปิดฟอร์มรูป และเข้าถึงเมนูบัญชี ฝั่ง API ผ่าน 13/13 เคส / UI revision 6b55d5f: desktop Edge and 320/390-pixel browser checks covered navigation, search, image form, and account menus. The HTTP integration suite passed 13/13 cases.
- ภาพเดสก์ท็อปและมือถือใน [README หลัก](../README.md#หน้าจอ--screenshots) เป็นหลักฐานการแสดงผลในเครื่องด้วยข้อมูลตัวอย่าง ไม่ใช่หลักฐานว่าเว็บออนไลน์อัปเดตแล้วหรือทดสอบทุกเบราว์เซอร์ / The captures document the local board with sample data; they do not verify production deployment or broad cross-browser coverage.
- `pnpm --dir backend test` รันชุดทดสอบ HTTP กับ SQLite ชั่วคราว ครอบคลุมสิทธิ์ ลำดับบล็อก การเก็บรูป การแก้ไขชนกัน ประวัติ และการกู้คืน ไม่ใช่ชุด E2E ของ React หรือการทดสอบคลิปบอร์ดระบบ / The HTTP integration suite covers permissions, ordering, image persistence, conflicts, history and recovery on temporary SQLite. It is not a React E2E or native clipboard test.
- ถ้าจะตรวจหน้าเว็บเพิ่ม ให้ลองด้วยข้อมูลทดสอบ: สลับหน้าบนมือถือ เลือกรูปจากไฟล์และวางจากคลิปบอร์ดจริงแยกกัน เปิดลิงก์เผยแพร่แบบไม่ล็อกอิน และรีเฟรชเพื่อเช็กข้อจำกัดของ session / For a follow-up UI check with test data, switch pages on mobile, test file selection and real clipboard paste separately, open a published link signed out, and refresh to confirm session behavior.
