#!/usr/bin/env python3
"""Write the channel's latest upload to data/videos.json (run daily by CI)."""
import json
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

CHANNEL_ID = "UC3vr00ph5RuLVfQf5Z8cqKA"  # youtube.com/@eqanio
OUT = Path(__file__).resolve().parent.parent / "data" / "videos.json"
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}

url = f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}"
with urllib.request.urlopen(url, timeout=20) as response:
    root = ET.fromstring(response.read())

videos = [{
    "id": e.findtext("yt:videoId", namespaces=NS),
    "title": e.findtext("a:title", namespaces=NS),
    "published": e.findtext("a:published", namespaces=NS)[:10],
} for e in root.findall("a:entry", NS)]
videos.sort(key=lambda v: v["published"], reverse=True)

if not videos:
    raise SystemExit("The feed returned no videos; videos.json is unchanged.")
OUT.write_text(json.dumps({"videos": videos[:1]}, indent=1) + "\n")
print(f"Latest upload: {videos[0]['title']} ({videos[0]['published']})")
