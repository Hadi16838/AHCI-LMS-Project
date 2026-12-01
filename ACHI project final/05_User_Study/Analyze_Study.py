"""Analyze genuine, completed StudyFlow recorder exports. Python 3.9+.
Usage: python Analyze_Study.py path/to/recordings --out Results
Input: one JSON recording per participant, a JSON list of recordings, or
       the CSV file downloaded by the runner (trial data only).
Optional: install matplotlib to generate descriptive charts.
No participant records or results are generated without input data.
"""
from pathlib import Path
from collections import Counter, defaultdict
from statistics import median, quantiles
import argparse
import csv
import json
import math
import re

FIELDS = ["participant", "order", "trial", "version", "task",
          "first_exposure", "outcome", "completed", "correct", "seconds",
          "errors", "effort", "answer", "comments"]
NUMERIC = ["trial", "task", "first_exposure", "completed", "correct",
           "errors", "effort"]

def expected(code):
    first = "A" if int(code[1:]) % 2 else "B"
    second = "B" if first == "A" else "A"
    return first + second, [(first, 1), (first, 2), (second, 1),
                            (second, 2), ("B", 3), ("B", 4), ("B", 5)]

def validate(session):
    code = session.get("participant", "")
    if not re.fullmatch(r"P(?:00[1-9]|01[0-9]|020)", code):
        raise ValueError("Invalid participant ID; expected P001–P020")
    order, pairs = expected(code)
    if session.get("order") != order or len(session.get("records", [])) != 7:
        raise ValueError(f"{code}: wrong order or incomplete session")
    records = sorted(session["records"], key=lambda r: int(r["trial"]))
    for i, r in enumerate(records):
        if not all(k in r for k in FIELDS):
            raise ValueError(f"{code}: missing trial fields")
        for k in NUMERIC:
            r[k] = int(r[k])
        r["seconds"] = float(r["seconds"])
        if (r["participant"] != code or r["order"] != order
                or r["trial"] != i + 1 or (r["version"], r["task"]) != pairs[i]
                or r["first_exposure"] != int(i < 2)):
            raise ValueError(f"{code}: invalid trial sequence")
        if r["outcome"] not in {"finished", "skipped", "timeout"}:
            raise ValueError(f"{code}: unknown outcome")
        if (r["completed"] != int(r["outcome"] == "finished")
                or r["correct"] not in (0, 1) or r["correct"] > r["completed"]
                or not math.isfinite(r["seconds"])
                or not 0 <= r["seconds"] <= (300 if r["task"] == 5 else 120)
                or r["errors"] < 0 or not 1 <= r["effort"] <= 9):
            raise ValueError(f"{code}: inconsistent measure on trial {i + 1}")
    feedback = session.get("feedback", {})
    if feedback:
        feedback["plannerUse"] = int(feedback["plannerUse"])
        if (feedback["preference"] not in {"A", "B", "equal"}
                or feedback["plannerClear"] not in {"yes", "partly", "no"}
                or not 1 <= feedback["plannerUse"] <= 5):
            raise ValueError(f"{code}: invalid feedback")
    return code, records, feedback

def load(path):
    if path.suffix.lower() == ".csv":
        groups = defaultdict(list)
        with path.open(encoding="utf-8-sig", newline="") as f:
            for row in csv.DictReader(f):
                groups[row["participant"]].append(row)
        return [{"participant": code, "order": rows[0]["order"],
                 "records": rows, "feedback": {}}
                for code, rows in groups.items()]
    obj = json.loads(path.read_text(encoding="utf-8-sig"))
    return obj if isinstance(obj, list) else [obj]

def safe(value):
    if isinstance(value, str) and value.startswith(("=", "+", "-", "@", "\t", "\r")):
        return "'" + value
    return value

def table(path, fields, rows):
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        for row in rows:
            writer.writerow({k: safe(row.get(k, "")) for k in fields})

def med(xs):
    return round(median(xs), 2) if xs else ""

def iqr(xs):
    if len(xs) < 2:
        return ""
    q = quantiles(xs, n=4, method="inclusive")
    return f"{q[0]:.2f}–{q[2]:.2f}"

def summary(label, rows):
    good = [r["seconds"] for r in rows if r["correct"] == 1]
    return {"group": label, "participants": len({r["participant"] for r in rows}),
            "attempted": len(rows), "completed": sum(r["completed"] for r in rows),
            "correct": len(good), "correct_percent": round(100*len(good)/len(rows), 2) if rows else "",
            "median_correct_time_s": med(good), "correct_time_iqr_s": iqr(good),
            "median_errors": med([r["errors"] for r in rows]),
            "median_effort": med([r["effort"] for r in rows])}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inputs", nargs="+", type=Path)
    parser.add_argument("--out", type=Path, default=Path("Results"))
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    files = []
    for p in args.inputs:
        files += sorted(q for q in p.glob("*") if q.is_file() and q.suffix.lower() in (".csv", ".json")) if p.is_dir() else [p]
    sessions = {}
    rejected = []
    for path in files:
        try:
            for obj in load(path):
                try:
                    code, rows, fb = validate(obj)
                    if code in sessions:
                        raise ValueError(f"{code}: duplicate (first valid recording retained)")
                    sessions[code] = (rows, fb)
                except (KeyError, TypeError, ValueError, AttributeError) as e:
                    rejected.append(f"{path.name}: {e}")
        except (KeyError, TypeError, ValueError, OSError, AttributeError) as e:
            rejected.append(f"{path.name}: {e}")
    rows = [r for code in sorted(sessions) for r in sessions[code][0]]
    notes = [
        f"Valid sessions: {len(sessions)} / 20 target; valid recorded trials: {len(rows)} / 140 target.",
        "Odd codes A-first; even codes B-first. Primary comparison uses first exposure to T1 and T2.",
        "All rates use actual attempted-trial denominators; correct time excludes incorrect/skipped/timed-out trials.",
        "Median and interquartile range (25th–75th percentile) are descriptive. Blank = no data.",
        "Repeated exposures may reflect practice/recall. B-only T3–T5 and feedback are exploratory.",
        "No inferential statistics or causal claims; inspect actual records, comments and missing data before interpreting.",
    ]
    if not rows:
        (args.out/"Analysis_Status.txt").write_text("\n".join(notes + ["No participant data supplied. Results remain pending."] + rejected), encoding="utf-8")
        print("No valid recordings; study results remain pending.")
        return
    table(args.out/"Validated_Trials.csv", FIELDS, rows)
    primary = [r for r in rows if r["first_exposure"] == 1]
    comparison = [summary(v + " T1–T2", [r for r in primary if r["version"] == v]) for v in "AB"]
    for t in (1, 2):
        for v in "AB":
            comparison.append(summary(f"{v} T{t}", [r for r in primary if r["version"] == v and r["task"] == t]))
    explore = [summary(f"B T{t}", [r for r in rows if r["version"] == "B" and r["task"] == t]) for t in (3, 4, 5)]
    result_fields = list(comparison[0])
    table(args.out/"Primary_Comparison.csv", result_fields, comparison)
    table(args.out/"Exploratory_Tasks.csv", result_fields, explore)
    pairs = []
    for task in (1, 2):
        matched = [(next(r for r in rs if r["task"] == task and r["version"] == "A"),
                    next(r for r in rs if r["task"] == task and r["version"] == "B")) for rs, _ in sessions.values()]
        both = [(a,b) for a,b in matched if a["correct"] and b["correct"]]
        pairs.append({"task": task, "paired_students": len(matched), "both_correct": len(both),
                      "median_B_minus_A_correct_time_s": med([b["seconds"]-a["seconds"] for a,b in both]),
                      "median_B_minus_A_errors": med([b["errors"]-a["errors"] for a,b in matched]),
                      "median_B_minus_A_effort": med([b["effort"]-a["effort"] for a,b in matched])})
    table(args.out/"Repeated_Paired_Exploratory.csv", list(pairs[0]), pairs)
    feedback = [{"participant": code, **fb} for code, (_,fb) in sorted(sessions.items()) if fb]
    table(args.out/"Feedback.csv", ["participant", "preference", "reason", "plannerUse", "plannerClear", "improvement"], feedback)
    notes += [
        f"Final feedback records: {len(feedback)}.",
        f"Layout preference: {dict(Counter(f['preference'] for f in feedback))}",
        f"Planner understandable/editable: {dict(Counter(f['plannerClear'] for f in feedback))}",
        f"Planner usefulness median: {med([f['plannerUse'] for f in feedback]) or 'Pending'} / 5",
        "Code IDs without a validated session: " + ", ".join(f"P{i:03d}" for i in range(1,21) if f"P{i:03d}" not in sessions),
    ]
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        fig, axes = plt.subplots(1,2,figsize=(10,4.5),layout="constrained")
        colors = ["#526681", "#3659C5"]
        for i,v in enumerate("AB"):
            p = comparison[i]
            if p["attempted"]:
                axes[0].bar(i,p["correct_percent"],color=colors[i],width=.6)
                axes[0].text(i,p["correct_percent"]+2,f"{p['correct']}/{p['attempted']}",ha="center")
            good=[r["seconds"] for r in primary if r["version"]==v and r["correct"]]
            if good:
                axes[1].boxplot(good,positions=[i],widths=.55,patch_artist=True,
                                boxprops={"facecolor":colors[i],"alpha":.65},medianprops={"color":"black"})
                axes[1].scatter([i]*len(good),good,color=colors[i],alpha=.38,s=18,zorder=3)
        axes[0].set(ylim=(0,112),ylabel="Correct trials (%)",title="Correctness: T1–T2")
        axes[1].set(ylabel="Elapsed time (s)",title="Time on correct trials")
        for ax in axes:
            ax.set_xticks([0,1],["Version A","Version B"])
            ax.grid(axis="y",alpha=.2)
            ax.spines[["top","right"]].set_visible(False)
        fig.suptitle(f"StudyFlow · First exposure · {len(sessions)} valid participant sessions")
        fig.savefig(args.out/"First_Exposure_Results.png",dpi=200)
        plt.close(fig)
    except ImportError:
        notes.append("Chart not generated because matplotlib is not installed; CSV analysis is complete.")
    (args.out/"Analysis_Status.txt").write_text("\n".join(notes+["","Rejected / duplicate records:"]+(rejected or ["None"])),encoding="utf-8")
    print("\n".join(notes))

if __name__ == "__main__":
    main()
