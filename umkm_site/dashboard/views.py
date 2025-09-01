# dashboard/views.py
from django.shortcuts import render

def index(request):
    modules = [
        {"id":1,"name":"Business Fundamentals","attendance":92,"preTest":65,"postTest":78,"assignmentRate":85,"avgScore":82},
        {"id":2,"name":"Financial Management","attendance":89,"preTest":58,"postTest":75,"assignmentRate":78,"avgScore":79},
        {"id":3,"name":"Marketing Basics","attendance":87,"preTest":62,"postTest":80,"assignmentRate":82,"avgScore":81},
        {"id":4,"name":"Digital Marketing","attendance":85,"preTest":55,"postTest":73,"assignmentRate":75,"avgScore":76},
        {"id":5,"name":"Business Planning","attendance":88,"preTest":60,"postTest":77,"assignmentRate":73,"avgScore":78},
        {"id":6,"name":"Legal Aspects","attendance":83,"preTest":52,"postTest":69,"assignmentRate":68,"avgScore":72},
        {"id":7,"name":"Operations Management","attendance":86,"preTest":57,"postTest":74,"assignmentRate":71,"avgScore":75},
        {"id":8,"name":"Customer Service","attendance":90,"preTest":63,"postTest":81,"assignmentRate":80,"avgScore":83},
        {"id":9,"name":"Technology Integration","attendance":82,"preTest":48,"postTest":68,"assignmentRate":65,"avgScore":70},
        {"id":10,"name":"Growth Strategies","attendance":84,"preTest":59,"postTest":76,"assignmentRate":69,"avgScore":74},
    ]

    students = [
        {"id":1,"name":"Sarah Johnson","email":"sarah.j@email.com","location":"jakarta","attendance":9,"assignments":8,"avgScore":85.2,"status":"excellent"},
        {"id":2,"name":"Michael Chen","email":"m.chen@email.com","location":"surabaya","attendance":8,"assignments":7,"avgScore":78.5,"status":"good"},
        {"id":3,"name":"Emma Rodriguez","email":"emma.r@email.com","location":"bandung","attendance":10,"assignments":9,"avgScore":92.1,"status":"excellent"},
        {"id":4,"name":"David Kim","email":"d.kim@email.com","location":"jakarta","attendance":7,"assignments":5,"avgScore":65.8,"status":"needs-improvement"},
        {"id":5,"name":"Lisa Thompson","email":"lisa.t@email.com","location":"surabaya","attendance":9,"assignments":8,"avgScore":81.7,"status":"good"},
        {"id":6,"name":"James Wilson","email":"j.wilson@email.com","location":"bandung","attendance":6,"assignments":4,"avgScore":58.3,"status":"needs-improvement"},
        {"id":7,"name":"Maria Garcia","email":"maria.g@email.com","location":"jakarta","attendance":10,"assignments":10,"avgScore":88.9,"status":"excellent"},
        {"id":8,"name":"Robert Brown","email":"r.brown@email.com","location":"surabaya","attendance":8,"assignments":7,"avgScore":74.2,"status":"good"},
    ]

    context = {
        "modules": modules,
        "students": students,
        "totals": {
            "total_students": 125,
            "avg_attendance_pct": 87,
            "assignment_rate_pct": 73,
            "avg_score": 78.5,
            "completion_rate_pct": 68,
        },
        "locations_meta": [
            {"key":"jakarta","name":"Jakarta","students":45,"attendance":89,"assign_rate":78,"avg_score":81.2},
            {"key":"surabaya","name":"Surabaya","students":38,"attendance":85,"assign_rate":71,"avg_score":76.8},
            {"key":"bandung","name":"Bandung","students":42,"attendance":87,"assign_rate":69,"avg_score":77.9},
        ]
    }
    return render(request, "dashboard/index.html", context)
