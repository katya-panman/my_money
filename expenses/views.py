import json
from django.http import JsonResponse, HttpResponseNotAllowed
from datetime import date
from django.views.decorators.csrf import csrf_exempt
from django.forms.models import model_to_dict

from .models import Expenses


@csrf_exempt
def expense_list(request):
    """
    GET /api/expenses/ ->return JSON list of all expenses
    """
    if request.method == 'GET':
        query_set = Expenses.objects.all().order_by('-date')
        data = [model_to_dict(exp) for exp in query_set]
        return JsonResponse(data, safe=False)
    
    if request.method == 'POST':
        try:
            body = json.loads(request.body)
            expense = Expenses.objects.create(
                amount      = body['amount'],
                date        = body['date'],
                category    = body['category'],
                description = body.get('description', '')
            )
            return JsonResponse(model_to_dict(expense), status=201)
        except(ValueError, KeyError) as e:
            return JsonResponse({"error": "Invalid data", "details":str(e)}, status=400)
        

    return HttpResponseNotAllowed(['GET','POST'])
