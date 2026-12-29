#!/usr/bin/env python3
"""Write public GitHub, LeetCode and NeetCode activity to data/coding.json (run daily by CI).

A source that fails keeps its previous data, so one outage does not blank the page.
"""
import json
import re
import sys
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "data" / "coding.json"
GITHUB_USER = "eqan"
LEETCODE_USER = "eqan"
NEETCODE_HANDLE = "IonicBlaze749"
TODAY = datetime.now(timezone.utc).date()
SINCE = (TODAY - timedelta(days=370)).isoformat()


def fetch(url, payload=None, headers=None):
    body = json.dumps(payload).encode() if payload else None
    request = urllib.request.Request(url, data=body, headers={
        "User-Agent": "Mozilla/5.0 (portfolio activity sync)",
        "Content-Type": "application/json",
        **(headers or {}),
    })
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read().decode("utf-8")


def recent(days):
    return {day: count for day, count in sorted(days.items()) if count and day >= SINCE}


def github():
    # The public calendar, so the page only shows what any visitor to the profile sees.
    html = fetch(f"https://github.com/users/{GITHUB_USER}/contributions",
                 headers={"X-Requested-With": "XMLHttpRequest"})
    tips = dict(re.findall(r'<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</tool-tip>', html))
    days = {}
    for cell in re.findall(r'<td[^>]*ContributionCalendar-day[^>]*>', html):
        date = re.search(r'data-date="([\d-]+)"', cell)
        cell_id = re.search(r'\bid="([^"]+)"', cell)
        if date and cell_id:
            number = re.match(r"\s*([\d,]+)", tips.get(cell_id[1], ""))
            days[date[1]] = int(number[1].replace(",", "")) if number else 0
    total = re.search(r"([\d,]+)\s+contributions?\s+in the last year", html)
    if len(days) < 300 or not total:
        raise ValueError("GitHub's contribution page has changed shape")
    return {"total": int(total[1].replace(",", "")), "days": recent(days)}


def leetcode():
    query = """query($u: String!, $now: Int!, $before: Int!) {
      matchedUser(username: $u) {
        submitStatsGlobal { acSubmissionNum { difficulty count } }
        now: userCalendar(year: $now) { submissionCalendar }
        before: userCalendar(year: $before) { submissionCalendar }
      }
    }"""
    data = json.loads(fetch("https://leetcode.com/graphql", {
        "query": query,
        "variables": {"u": LEETCODE_USER, "now": TODAY.year, "before": TODAY.year - 1},
    }, {"Referer": "https://leetcode.com"}))["data"]["matchedUser"]
    solved = {r["difficulty"].lower(): r["count"] for r in data["submitStatsGlobal"]["acSubmissionNum"]}
    days = {}
    for year in ("before", "now"):
        for stamp, count in json.loads(data[year]["submissionCalendar"]).items():
            days[datetime.fromtimestamp(int(stamp), timezone.utc).date().isoformat()] = count
    return {"solved": solved, "days": recent(days)}


def neetcode():
    # The same anonymous request NeetCode's public profile page makes. It is
    # undocumented, so it may change without notice.
    data = json.loads(fetch(
        "https://us-central1-neetcode-dd170.cloudfunctions.net/callableFunctionHttp",
        {"data": {"functionId": "getProfileByHandle", "handle": NEETCODE_HANDLE}},
    ))["data"]
    return {
        "solved": data["ranking"]["userSolvedCount"],
        "maxStreak": data["maxStreak"],
        "difficulty": {level: v["completed"] for level, v in data["ncAllDifficultyStats"].items()},
        "days": recent(data["activityByDate"]),
    }


def main():
    previous = json.loads(OUT.read_text()) if OUT.exists() else {}
    result = dict(previous)
    failed = []
    sources = {"github": github, "leetcode": leetcode, "neetcode": neetcode}
    for name, source in sources.items():
        try:
            result[name] = source()
            print(f"{name}: {len(result[name]['days'])} active days")
        except Exception as error:  # any one source may be down or blocked
            failed.append(name)
            print(f"::warning::{name} not refreshed: {error!r}")

    if len(failed) == len(sources):
        sys.exit("No source could be read; coding.json is unchanged.")
    if {k: v for k, v in result.items() if k != "updated"} != {k: v for k, v in previous.items() if k != "updated"}:
        result["updated"] = TODAY.isoformat()
        OUT.write_text(json.dumps(result, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
