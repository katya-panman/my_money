import json
from django.http import JsonResponse, HttpResponse, HttpResponseNotAllowed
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
        query_set = Expenses.objects.filter(is_deleted=False).order_by('-date')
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


@csrf_exempt
def expense_detail(request, pk):
    try:
        expense = Expenses.objects.get(pk=pk)
    except Expenses.DoesNotExist:
        return JsonResponse({'error': 'Not found'}, status=404)
    

    if request.method == 'GET':
        return JsonResponse(model_to_dict(expense))

    if request.method == 'PUT':
        body = json.loads(request.body)
        expense.amount      = body.get('amount', expense.amount)
        expense.date        = body.get('date', expense.date)
        expense.category    = body.get('category', expense.category)
        expense.description = body.get('description', expense.description)
        expense.save()
        return JsonResponse(model_to_dict(expense))
    

    if request.method == 'DELETE':
        expense.is_deleted = True
        expense.save()
        return HttpResponse(status=204)
    
@csrf_exempt
def expenses_breakdown(request):
    query_set = Expenses.objects.filter(is_deleted=False)
    category = request.GET.get('category')
    if category:
        query_set = query_set.filter(category=category)
    
    start_date = request.GET.get('start_date')
    end_date = request.GET.get('end_date')
    if start_date:
        query_set = query_set.filter(date__gte=start_date)
    if end_date:
        query_set = query_set.filter(date__lte=end_date)
    
    query_set = query_set.order_by('-date')
    expenses = [model_to_dict(exp) for exp in query_set]

    total = sum(float(exp['amount']) for exp in expenses)

    response_data = {
        'expenses': expenses,
        'total': total,
        'category': category,
        'start_date': start_date,
        'end_date': end_date,
        'count': len(expenses)
    }
    return JsonResponse(response_data, safe=False)    
