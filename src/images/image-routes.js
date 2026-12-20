const multer = require("multer");
const { assert } = require("../shared/http");
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
function registerImageRoutes({
  app,
  auth,
  page,
  permit,
  block,
  get,
  addBlock,
}) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 4, fieldSize: 2048 },
  });
  app.post(
    "/pages/:id/images",
    auth,
    (req, res, n) => {
      permit(req, page(req.params.id), "write");
      n();
    },
    upload.single("image"),
    (req, res) => {
      const a = req.file?.buffer;
      assert(a?.length >= 12, 400, "Missing or invalid image");
      const mime = a
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        ? "image/png"
        : a[0] === 255 && a[1] === 216 && a[2] === 255
          ? "image/jpeg"
          : a.subarray(0, 4).toString() === "RIFF" &&
              a.subarray(8, 12).toString() === "WEBP"
            ? "image/webp"
            : null;
      assert(mime, 400, "Image must be JPEG, PNG or WebP");
      res
        .status(201)
        .json(addBlock(req, "image", req.body, { mime, bytes: a }));
    },
  );
  app.get(
    "/pages/:id/images/:bid",
    (req, res, n) => {
      const p = page(req.params.id);
      if (p.published) return n();
      auth(req, res, () => {
        permit(req, p, "read");
        n();
      });
    },
    (req, res) => {
      const b = block(req.params.bid);
      assert(
        b.page === req.params.id && !b.deleted && b.type === "image",
        404,
        "Image not found",
      );
      const a = get("SELECT mime,bytes FROM assets WHERE bid=?", b.id);
      assert(a, 404, "Image not found");
      res
        .set({
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, no-store",
        })
        .type(a.mime)
        .send(Buffer.from(a.bytes));
    },
  );
}
module.exports = { registerImageRoutes };
