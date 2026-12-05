"""
Random-access text & image extractor for Édito A1 (2e édition):
  - Méthode de français (348 MB PDF, xref random-access, never loads whole file into RAM)
  - Cahier d'activités (35.8 MB scanned + OCR PDF, ObjStm + OCR XObject decoder)

Usage:
  python scripts/extract_edito.py
  python scripts/extract_edito.py --dump-cahier-jpg 5 6 7 8
"""
import argparse
import os
import re
import sys
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
METHODE_PDF = os.path.join(
    ROOT,
    "Édito A1 méthode de français - 2e edition ( etc.) (z-library.sk, 1lib.sk, z-lib.sk).pdf",
)
CAHIER_PDF = os.path.join(
    ROOT,
    "Edito A1 Cahier dactivites (Édito A1 Cahier dactivités) ( etc.) (z-library.sk, 1lib.sk, z-lib.sk).pdf",
)
OUT_DIR = os.path.join(ROOT, "scripts", "extracted")


def parse_cmap(b: bytes) -> dict[int, str]:
    cmap: dict[int, str] = {}
    for blk in re.findall(rb"beginbfchar(.*?)endbfchar", b, re.S):
        for m in re.finditer(rb"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>", blk):
            try:
                cmap[int(m.group(1), 16)] = bytes.fromhex(m.group(2).decode()).decode(
                    "utf-16-be", errors="ignore"
                )
            except Exception:
                pass
    for blk in re.findall(rb"beginbfrange(.*?)endbfrange", b, re.S):
        for m in re.finditer(
            rb"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(?:<([0-9A-Fa-f]+)>|\[(.*?)\])",
            blk,
            re.S,
        ):
            s, e = int(m.group(1), 16), int(m.group(2), 16)
            if m.group(3):
                d = int(m.group(3), 16)
                for i in range(e - s + 1):
                    cmap[s + i] = chr(d + i)
            elif m.group(4):
                for i, v in enumerate(re.findall(rb"<([0-9A-Fa-f]+)>", m.group(4))):
                    try:
                        cmap[s + i] = bytes.fromhex(v.decode()).decode(
                            "utf-16-be", errors="ignore"
                        )
                    except Exception:
                        pass
    return cmap


def decode_stream_text(dec: bytes, font_cmaps: dict[bytes, dict[int, str]], single_cmap: dict[int, str] | None = None) -> str:
    out: list[str] = []
    cur = single_cmap if single_cmap is not None else {}
    pattern = re.compile(
        rb"/([^\s/]+)\s+[\d.\-]+\s+Tf|\(([^()]*(?:\\.[^()]*)*)\)|<([0-9A-Fa-f]+)>|(-?\d+(?:\.\d+)?)\s+(?=\(|<)|T[dD\*]|ET"
    )
    for m in pattern.finditer(dec):
        if m.group(1):
            if single_cmap is None:
                cur = font_cmaps.get(m.group(1), {})
        elif m.group(2) is not None:
            raw = m.group(2)
            i = 0
            while i < len(raw):
                if raw[i : i + 1] == b"\\" and i + 1 < len(raw):
                    nxt = raw[i + 1 : i + 2]
                    if nxt in b"01234567":
                        mo = re.match(rb"[0-7]{1,3}", raw[i + 1 : i + 4])
                        val = int(mo.group(0), 8)
                        out.append(cur.get(val, chr(val) if 32 <= val < 127 else ""))
                        i += 1 + len(mo.group(0))
                        continue
                    esc = {b"n": 10, b"r": 13, b"t": 9, b"(": 40, b")": 41, b"\\": 92}.get(
                        nxt, nxt[0]
                    )
                    out.append(cur.get(esc, chr(esc) if 32 <= esc < 127 else ""))
                    i += 2
                else:
                    val = raw[i]
                    out.append(cur.get(val, chr(val) if 32 <= val < 127 else ""))
                    i += 1
        elif m.group(3) is not None:
            hx = m.group(3).decode()
            step = 4 if len(hx) % 4 == 0 and any(k > 255 for k in cur) else 2
            for j in range(0, len(hx), step):
                out.append(cur.get(int(hx[j : j + step], 16), ""))
        elif m.group(4) is not None:
            if float(m.group(4)) < -110:
                out.append(" ")
        else:
            out.append(" ")
    text = "".join(out).replace("\x00", "")
    # Collapse single-space-per-letter OCR artifacts when needed? Keep normal spacing first, just tidy multiples
    return re.sub(r"[ \t]+", " ", text).strip()


class MethodeReader:
    def __init__(self, path: str):
        self.f = open(path, "rb")
        self.f.seek(0, 2)
        sz = self.f.tell()
        self.f.seek(max(0, sz - 4096))
        tail = self.f.read()
        self.xref_off = int(re.search(rb"startxref\s+(\d+)", tail).group(1))
        self.f.seek(self.xref_off)
        xref_data = self.f.read()
        lines = xref_data.splitlines()
        self.offsets: dict[int, int] = {}
        i = 1
        while i < len(lines):
            ln = lines[i].strip()
            if ln.startswith(b"trailer"):
                break
            parts = ln.split()
            if len(parts) == 2 and parts[0].isdigit():
                s, c = int(parts[0]), int(parts[1])
                i += 1
                for k in range(c):
                    e = lines[i].strip().split()
                    if len(e) >= 3 and e[2] == b"n":
                        self.offsets[s + k] = int(e[0])
                    i += 1
            else:
                i += 1
        so = sorted(set(self.offsets.values()))
        self.nxt = {so[j]: so[j + 1] for j in range(len(so) - 1)}
        self.nxt[so[-1]] = self.xref_off

        root_id = int(re.search(rb"/Root\s+(\d+)\s+0\s+R", xref_data).group(1))
        pages_id = int(re.search(rb"/Pages\s+(\d+)\s+0\s+R", self.get_obj(root_id)).group(1))
        self.page_ids = self._collect_pages(pages_id)

    def get_obj(self, oid: int, cap: int = 12_000_000) -> bytes:
        if oid not in self.offsets:
            return b""
        o = self.offsets[oid]
        self.f.seek(o)
        return self.f.read(min(self.nxt[o] - o, cap))

    def decomp(self, body: bytes) -> bytes:
        sm = re.search(rb"stream\r?\n", body)
        if not sm:
            return b""
        end = body.rfind(b"endstream")
        raw = body[sm.end() : end].strip(b"\r\n")
        if b"/FlateDecode" in body[: sm.start()]:
            try:
                return zlib.decompress(raw)
            except Exception:
                return b""
        return raw

    def _collect_pages(self, oid: int) -> list[int]:
        b = self.get_obj(oid, 100_000)
        if re.search(rb"/Type\s*/Pages\b", b):
            km = re.search(rb"/Kids\s*\[(.*?)\]", b, re.S)
            res: list[int] = []
            if km:
                for r in re.findall(rb"(\d+)\s+0\s+R", km.group(1)):
                    res.extend(self._collect_pages(int(r)))
            return res
        return [oid]

    def extract_page(self, pnum: int) -> str:
        b = self.get_obj(self.page_ids[pnum - 1], 100_000)
        cids: list[int] = []
        cm = re.search(rb"/Contents\s+(\d+)\s+0\s+R", b)
        if cm:
            cids = [int(cm.group(1))]
        else:
            ca = re.search(rb"/Contents\s*\[(.*?)\]", b, re.S)
            if ca:
                cids = [int(r) for r in re.findall(rb"(\d+)\s+0\s+R", ca.group(1))]
        rm = re.search(rb"/Resources\s+(\d+)\s+0\s+R", b)
        res_b = self.get_obj(int(rm.group(1)), 200_000) if rm else b
        fm = re.search(rb"/Font\s*<<(.*?)>>", res_b, re.S)
        if not fm:
            fref = re.search(rb"/Font\s+(\d+)\s+0\s+R", res_b)
            fm_body = self.get_obj(int(fref.group(1)), 200_000) if fref else b""
        else:
            fm_body = fm.group(1)

        font_cmaps: dict[bytes, dict[int, str]] = {}
        for m in re.finditer(rb"/([^\s/]+)\s+(\d+)\s+0\s+R", fm_body):
            fb = self.get_obj(int(m.group(2)), 200_000)
            tm = re.search(rb"/ToUnicode\s+(\d+)\s+0\s+R", fb)
            if tm:
                font_cmaps[m.group(1)] = parse_cmap(self.decomp(self.get_obj(int(tm.group(1)), 500_000)))

        parts: list[str] = []
        for cid in cids:
            dec = self.decomp(self.get_obj(cid, 12_000_000))
            if dec:
                t = decode_stream_text(dec, font_cmaps)
                if t:
                    parts.append(t)
        raw_txt = " ".join(parts)
        # Methode often encodes doubled shadows (e.g. "Unité 1 Unité 1") or clean text
        return raw_txt


class CahierReader:
    def __init__(self, path: str):
        with open(path, "rb") as f:
            data = f.read()
        self.objs: dict[int, bytes] = {}
        for m in re.finditer(rb"(\d+)\s+0\s+obj\b(.*?)endobj", data, re.S):
            self.objs[int(m.group(1))] = m.group(2)
        for oid, body in list(self.objs.items()):
            if b"/ObjStm" in body[:300]:
                sm = re.search(rb"stream\r?\n(.*?)\r?\nendstream", body, re.S)
                nm = re.search(rb"/N\s+(\d+)", body[:300])
                fm = re.search(rb"/First\s+(\d+)", body[:300])
                if sm and nm and fm:
                    raw = zlib.decompress(sm.group(1))
                    n, first = int(nm.group(1)), int(fm.group(1))
                    header = raw[:first].decode("ascii").split()
                    pairs = [(int(header[2 * i]), int(header[2 * i + 1])) for i in range(n)]
                    for idx, (sub_id, off) in enumerate(pairs):
                        end = first + pairs[idx + 1][1] if idx + 1 < n else len(raw)
                        self.objs[sub_id] = raw[first + off : end]

        root_pages = [
            int(re.search(rb"/Pages\s+(\d+)\s+0\s+R", b).group(1))
            for b in self.objs.values()
            if re.search(rb"/Type\s*/Catalog\b", b)
        ][0]
        self.page_order = self._collect_pages(root_pages)

    def decomp(self, body: bytes) -> bytes:
        sm = re.search(rb"stream\r?\n(.*?)\r?\nendstream", body, re.S)
        if not sm:
            return b""
        raw = sm.group(1)
        if b"/FlateDecode" in body[: sm.start()]:
            try:
                return zlib.decompress(raw)
            except Exception:
                return b""
        return raw

    def _collect_pages(self, oid: int) -> list[int]:
        body = self.objs.get(oid, b"")
        if re.search(rb"/Type\s*/Pages\b", body):
            km = re.search(rb"/Kids\s*\[(.*?)\]", body, re.S)
            res: list[int] = []
            if km:
                for ref in re.findall(rb"(\d+)\s+0\s+R", km.group(1)):
                    res.extend(self._collect_pages(int(ref)))
            return res
        return [oid]

    def extract_page(self, pnum: int) -> str:
        body = self.objs[self.page_order[pnum - 1]]
        om = re.search(rb"/OCR-[^\s]+\s+(\d+)\s+0\s+R", body)
        if not om:
            return ""
        obody = self.objs[int(om.group(1))]
        cmaps: dict[int, str] = {}
        for ref in re.findall(rb"(\d+)\s+0\s+R", obody[:600]):
            fb = self.objs.get(int(ref), b"")
            tm = re.search(rb"/ToUnicode\s+(\d+)\s+0\s+R", fb)
            if tm:
                cmaps.update(parse_cmap(self.decomp(self.objs.get(int(tm.group(1)), b""))))
            for ref2 in re.findall(rb"(\d+)\s+0\s+R", fb[:500]):
                fb2 = self.objs.get(int(ref2), b"")
                tm2 = re.search(rb"/ToUnicode\s+(\d+)\s+0\s+R", fb2)
                if tm2:
                    cmaps.update(parse_cmap(self.decomp(self.objs.get(int(tm2.group(1)), b""))))
        dec = self.decomp(obody)
        return decode_stream_text(dec, {}, single_cmap=cmaps)

    def dump_jpg(self, pnum: int, out_path: str) -> bool:
        body = self.objs[self.page_order[pnum - 1]]
        im = re.search(rb"/image\s+(\d+)\s+0\s+R", body)
        if not im:
            return False
        ibody = self.objs[int(im.group(1))]
        sm = re.search(rb"stream\r?\n(.*?)\r?\nendstream", ibody, re.S)
        if not sm:
            return False
        with open(out_path, "wb") as f:
            f.write(sm.group(1))
        return True


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dump-cahier-jpg", type=int, nargs="*", help="Page numbers to dump as JPEG")
    args = parser.parse_args()

    os.makedirs(OUT_DIR, exist_ok=True)
    cahier = CahierReader(CAHIER_PDF)

    if args.dump_cahier_jpg:
        pdir = os.path.join(OUT_DIR, "pages")
        os.makedirs(pdir, exist_ok=True)
        for p in args.dump_cahier_jpg:
            outp = os.path.join(pdir, f"cahier_p{p:03d}.jpg")
            ok = cahier.dump_jpg(p, outp)
            print(f"Dump cahier p.{p} -> {outp}: {ok}")
        return

    methode = MethodeReader(METHODE_PDF)
    print(f"Loaded Méthode ({len(methode.page_ids)} pages) & Cahier ({len(cahier.page_order)} pages)")

    # Méthode unit page spans (PDF 1-indexed pages):
    # U0: p.11-16, U1: p.17-30, U2: p.31-44, U3: p.45-58, U4: p.59-72
    methode_units = {
        "u0": range(11, 17),
        "u1": range(17, 31),
        "u2": range(31, 45),
        "u3": range(45, 59),
        "u4": range(59, 73),
    }
    for uk, pr in methode_units.items():
        chunks = []
        for p in pr:
            txt = methode.extract_page(p)
            chunks.append(f"=== MÉTHODE PDF p.{p} (len={len(txt)}) ===\n{txt}\n")
        out_path = os.path.join(OUT_DIR, f"methode_{uk}.txt")
        with open(out_path, "w", encoding="utf-8") as f:
            f.write("\n".join(chunks))
        print(f"Wrote {out_path} ({sum(len(c) for c in chunks)} chars)")

    # Cahier unit page spans (PDF pages, based on Sommaire + book offsets):
    # Note: Cahier PDF p.4 = Sommaire, book p.3 -> PDF p.5
    cahier_units = {
        "u0": range(5, 9),     # Bienvenue ! (book p.3-6)
        "u1": range(9, 19),    # Unité 1 (book p.7-16)
        "u2": range(19, 31),   # Unité 2 (book p.17-28)
        "u3": range(31, 45),   # Unité 3 (book p.29-42)
        "u4": range(45, 57),   # Unité 4 (book p.43-54)
    }
    for uk, pr in cahier_units.items():
        chunks = []
        for p in pr:
            txt = cahier.extract_page(p)
            chunks.append(f"=== CAHIER PDF p.{p} (book p.{p-2}, len={len(txt)}) ===\n{txt}\n")
        out_path = os.path.join(OUT_DIR, f"cahier_{uk}.txt")
        with open(out_path, "w", encoding="utf-8") as f:
            f.write("\n".join(chunks))
        print(f"Wrote {out_path} ({sum(len(c) for c in chunks)} chars)")

    # Cahier Transcriptions (PDF p.129-135) and Corrigés (PDF p.136-146)
    trans_chunks = [
        f"=== CAHIER TRANSCRIPTIONS PDF p.{p} ===\n{cahier.extract_page(p)}\n"
        for p in range(129, 136)
    ]
    with open(os.path.join(OUT_DIR, "cahier_transcriptions.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(trans_chunks))
    print("Wrote cahier_transcriptions.txt")

    corr_chunks = [
        f"=== CAHIER CORRIGÉS PDF p.{p} ===\n{cahier.extract_page(p)}\n"
        for p in range(136, 147)
    ]
    with open(os.path.join(OUT_DIR, "cahier_corriges.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(corr_chunks))
    print("Wrote cahier_corriges.txt")


if __name__ == "__main__":
    main()
