# dashboard/views.py
from django.shortcuts import render
from .csv_loader import load_all

def _pct(n, d): 
    return round((n/d)*100, 1) if d else 0.0

def index(request):
    modules, students_raw, progress_by_student = load_all()

    num_modules = len(modules)
    num_students = len(students_raw)

    # ---- Enrich students for the table (so JS can render without guessing) ----
    students = []
    total_attended = total_submitted = total_score_sum = total_score_cnt = 0
    completed_all = 0

    # Per-location aggregates (derived for locations_meta)
    per_loc = {}  # key -> {'name','students','attended','submitted','score_sum','score_cnt'}

    def loc_key(x): return (x or "").strip().lower()
    def loc_name(x): return (x or "").strip().title()

    for s in students_raw:
        sid = s["id"]
        prog = progress_by_student.get(sid, [])

        attended_cnt = sum(1 for r in prog if r["attended"])
        submitted_cnt = sum(1 for r in prog if r["submitted"] and r["score"] is not None)
        scores = [r["score"] for r in prog if r["score"] is not None]
        avg_score = round(sum(scores)/len(scores), 1) if scores else 0.0
        status = "excellent" if avg_score >= 85 else ("good" if avg_score >= 70 else "needs-improvement")

        students.append({
            "id": sid,
            "name": s["name"],
            "email": s["email"],
            "location": s["location"].lower(),
            "attendance": attended_cnt,
            "assignments": submitted_cnt,
            "avgScore": avg_score,
            "status": status,
        })

        total_attended += attended_cnt
        total_submitted += submitted_cnt
        total_score_sum += sum(scores)
        total_score_cnt += len(scores)
        if num_modules and submitted_cnt == num_modules:
            completed_all += 1  # define “completion” as submitted all modules

        # per-location
        lk = loc_key(s["location"])
        if lk not in per_loc:
            per_loc[lk] = {
                "name": loc_name(s["location"]),
                "students": 0, "attended": 0, "submitted": 0,
                "score_sum": 0, "score_cnt": 0
            }
        per_loc[lk]["students"] += 1
        per_loc[lk]["attended"] += attended_cnt
        per_loc[lk]["submitted"] += submitted_cnt
        per_loc[lk]["score_sum"] += sum(scores)
        per_loc[lk]["score_cnt"] += len(scores)

    active_students = sum(1 for s in students if s["attendance"] > 0)

    # ---- totals (all from CSVs) ----
    totals = {
        "total_students": num_students,
        "total_active_students": active_students,
        "avg_attendance_pct": _pct(total_attended, num_students * num_modules),
        "assignment_rate_pct": _pct(total_submitted, num_students * num_modules),
        "avg_score": round(total_score_sum/total_score_cnt, 1) if total_score_cnt else 0.0,
        "completion_rate_pct": _pct(completed_all, num_students),
    }

    # ---- locations_meta ----
    locations_meta = []
    for key, v in per_loc.items():
        denom = v["students"] * num_modules
        locations_meta.append({
            "key": key,
            "name": v["name"],
            "students": v["students"],
            "attendance": _pct(v["attended"], denom),
            "assign_rate": _pct(v["submitted"], denom),
            "avg_score": round(v["score_sum"]/v["score_cnt"], 1) if v["score_cnt"] else 0.0,
        })
    locations_meta.sort(key=lambda x: x["name"])
    
    # render single-page index (your tabs live here)
    return render(request, "dashboard/index.html", {
        "modules": modules,                       # for charts
        "students": students,                     # enriched table rows
        "locations_meta": locations_meta,         # cards/charts
        "totals": totals,                         # KPI cards
        "progress_by_student": progress_by_student,  # for per-student modal details
    })
