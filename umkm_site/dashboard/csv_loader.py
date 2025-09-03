# dashboard/csv_loader.py
import csv
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent / "data"  # put your CSVs here

def _read_csv(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

def load_all():
    """
    Returns: (modules, students, progress_by_student)
    - modules: list[dict]
    - students: list[dict]
    - progress_by_student: {student_id: list[dict]}
    """
    modules = _read_csv(DATA_DIR / "modules.csv")
    students = _read_csv(DATA_DIR / "students.csv")
    rows = _read_csv(DATA_DIR / "progress.csv")

    # coerce types
    for m in modules:
        m["id"] = int(m["id"])
    for s in students:
        s["id"] = int(s["id"])

    progress_by_student = {}
    for r in rows:
        sid = int(r["student_id"])
        pm = {
            "module_id": int(r["module_id"]),
            "attended": r["attended"] in ("1","true","True","yes","Yes"),
            "submitted": r["submitted"] in ("1","true","True","yes","Yes"),
            "score": int(r["score"]) if r.get("score") else None,
        }
        progress_by_student.setdefault(sid, []).append(pm)

    return modules, students, progress_by_student
