from django.http import JsonResponse
from datetime import date

EXPENSES = [
    {
        "id": 1,
        "amount": 12.50,
        "date": date.today().isoformat(),
        "category": "Food",
        "description": "Lunch"
    },
    {
        "id": 2,
        "amount": 7.25,
        "date": date.today().isoformat(),
        "category": "Transport",
        "description": "Bus ticket"
    },
]

def expense_list(request):
    """
    GET /api/expenses/ ->return JSON list of all expenses
    """
    return JsonResponse(EXPENSES, safe=False)
