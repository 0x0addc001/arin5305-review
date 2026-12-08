#!/usr/bin/env python3
"""把任意 PDF 每 2 页并排合成 1 页（A4 横向 2-up）。

    python3 tools/pdf_2up.py in.pdf out.pdf [--crop] [--footer] [--scale 0.7]

  --crop    先裁掉每页四周白边再贴合（原稿留白大时字会更大；有图/矢量图的文档慎用）
  --footer  页脚居中印 i/n
  --scale   手动指定缩放（默认按半页宽高自动取最大值）
"""
import argparse
import sys

import pymupdf

A4_W, A4_H = 841.89, 595.28
GAP = 10
MARGIN = 8
PAD = 10


def content_rect(page):
    rects = [pymupdf.Rect(b[:4]) for b in page.get_text("blocks")]
    for img in page.get_images(full=True):
        try:
            rects.extend(page.get_image_rects(img[0]))
        except Exception:
            pass
    if not rects:
        return page.rect
    box = rects[0]
    for r in rects[1:]:
        box |= r
    return (box + (-PAD, -PAD, PAD, PAD)) & page.rect


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--crop", action="store_true")
    ap.add_argument("--footer", action="store_true")
    ap.add_argument("--scale", type=float, default=None)
    a = ap.parse_args()

    src = pymupdf.open(a.src)
    out = pymupdf.open()
    margin_bottom = 22 if a.footer else MARGIN      # 页脚需要底部留白
    half_w = (A4_W - 2 * MARGIN - GAP) / 2
    box_h = A4_H - MARGIN - margin_bottom

    sheet = None
    for i, page in enumerate(src):
        slot = i % 2
        if slot == 0:
            sheet = out.new_page(width=A4_W, height=A4_H)
        area = pymupdf.Rect(MARGIN + slot * (half_w + GAP), MARGIN,
                            MARGIN + slot * (half_w + GAP) + half_w, MARGIN + box_h)
        r = content_rect(page) if a.crop else page.rect
        s = a.scale if a.scale else min(area.width / r.width, area.height / r.height)
        w, h = r.width * s, r.height * s
        dst = pymupdf.Rect(area.x0 + (area.width - w) / 2, area.y0 + (area.height - h) / 2,
                           area.x0 + (area.width + w) / 2, area.y0 + (area.height + h) / 2)
        sheet.show_pdf_page(dst, src, i, clip=r)

    if a.footer:
        total = len(out)
        for i, page in enumerate(out, 1):
            label = "%d/%d" % (i, total)
            w = pymupdf.get_text_length(label, fontname="helv", fontsize=7.5)
            page.insert_text((A4_W / 2 - w / 2, A4_H - 11), label,
                             fontname="helv", fontsize=7.5, color=(0.45, 0.45, 0.45))

    # 中间一条浅灰分隔线
    for page in out:
        page.draw_line((A4_W / 2, 18), (A4_W / 2, A4_H - 18), color=(0.85, 0.88, 0.9), width=0.6)

    out.set_metadata({"title": src.metadata.get("title") or a.dst,
                      "creator": "pdf_2up"})
    out.save(a.dst, deflate=True, garbage=4)
    print("wrote %s | %d -> %d pages" % (a.dst, len(src), len(out)))


if __name__ == "__main__":
    main()
