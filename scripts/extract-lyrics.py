from tencent_docx import Document
import json
import os

FILES = [
    "C:/Users/13598/OneDrive/文档/Adobe/王老先生有块地（乡村版）歌词.docx",
    "C:/Users/13598/OneDrive/文档/Adobe/小恐龙来了歌词.docx",
    "C:/Users/13598/OneDrive/文档/Adobe/摇摇船民谣版歌词.docx",
    "C:/Users/13598/OneDrive/文档/Adobe/五指歌爵士版歌词.docx",
    "C:/Users/13598/OneDrive/xwechat_files/wxid_4f4f8vvua89o12_cb1e/msg/file/2026-09/王老先生有块地歌词(1).docx",
    "C:/Users/13598/OneDrive/文档/Adobe/五指歌歌词.docx",
    "C:/Users/13598/OneDrive/文档/Adobe/摇摇船歌词.docx",
    "C:/Users/13598/OneDrive/文档/Adobe/全身抖一抖歌词.docx",
    "C:/Users/13598/OneDrive/xwechat_files/wxid_4f4f8vvua89o12_cb1e/msg/file/2026-08/颜色操歌词.docx",
    "C:/Users/13598/OneDrive/xwechat_files/wxid_4f4f8vvua89o12_cb1e/msg/file/2026-08/功夫小少年歌词.docx",
    "C:/Users/13598/OneDrive/文档/Adobe/小兔子乖乖（独立音乐版）歌词.docx",
    "C:/Users/13598/OneDrive/文档/Adobe/两只老虎（R&B版）歌词.docx",
    "C:/Users/13598/OneDrive/文档/Adobe/拔萝卜（说唱版）歌词.docx",
    "C:/Users/13598/OneDrive/文档/Adobe/一只哈巴狗（爵士版）歌词.docx",
    "C:/Users/13598/OneDrive/文档/Adobe/粉刷匠（Funk版）歌词.docx",
    "C:/Users/13598/OneDrive/xwechat_files/wxid_4f4f8vvua89o12_cb1e/msg/file/2026-07/一只哈巴狗歌词(1).docx",
    "C:/Users/13598/OneDrive/xwechat_files/wxid_4f4f8vvua89o12_cb1e/msg/file/2026-07/小星星歌词(1).docx",
    "C:/Users/13598/OneDrive/xwechat_files/wxid_4f4f8vvua89o12_cb1e/msg/file/2026-07/找朋友歌词(2).docx",
    "C:/Users/13598/OneDrive/文档/WPS Cloud Files/.1145909158/cachedata/93BBF1AFE60F4A3FBA6172701EB4E7E2/小老鼠上灯台歌词（7.14）.docx",
    "C:/Users/13598/OneDrive/文档/WPS Cloud Files/.1145909158/cachedata/1F79F0378AED4AB0B8F757E48DE814B2/两只老虎歌词（7.14）.docx",
    "C:/Users/13598/OneDrive/文档/WPS Cloud Files/.1145909158/cachedata/CA09ABFA0CA24FC99E87A1D83C71DCF8/拔萝卜歌词（7.14）.docx",
]

out = {}
for p in FILES:
    name = os.path.basename(p)
    if not os.path.exists(p):
        out[name] = ["__MISSING__"]
        continue
    try:
        doc = Document(p)
        lines = []
        for o in doc.iter_inner_content():
            t = getattr(o, "text", "").strip()
            if t:
                lines.extend([x.strip() for x in t.split("\n") if x.strip()])
        out[name] = lines
    except Exception as e:
        out[name] = ["__ERROR__ " + str(e)]

with open("scripts/lyrics-extracted.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=2)

for name, lines in out.items():
    print("=== " + name + " (" + str(len(lines)) + " lines) ===")
    for line in lines:
        print(line)
    print()
