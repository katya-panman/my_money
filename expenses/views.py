import json
from django.http import JsonResponse, HttpResponse, HttpResponseNotAllowed
from datetime import date
from django.views.decorators.csrf import csrf_exempt
from django.forms.models import model_to_dict

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.decorators import login_required


from .models import Expenses


@csrf_exempt
def user_login(request):
    if request.method == 'POST':
        body = json.loads(request.body)
        username = body.get('username')
        password = body.get('password')

        user = authenticate(request, username=username,
                            password=password)
        if user is not None:
            login(request, user)
            return JsonResponse({
                'success':True,
                'user': {'id': user.id, 'username': user.username}
            })
        else:
            return JsonResponse({'error': 'Invalid credentials'}, status=401)
        
        return HttpResponseNotAllowed(['POST'])
    

@csrf_exempt
def user_signup(request):
    if request.method == 'POST':
        body = json.loads(request.body)
        username = body.get('username')
        password = body.get('password')

        if User.objects.filter(username=username).exists():
            return JsonResponse({'error': 'Username already exists'}, status=400)
        
        user = User.objects.create_user(username=username,password=password)
        login(request, user)
        return JsonResponse({
            'success': True,
            'user': {'id': user.id, 'username': user.username}
        })
    
    return HttpResponseNotAllowed(['POST'])

def user_logout(request):
    logout(request)
    return JsonResponse({'success': True})

def current_user(request):
    if request.user.is_authenticated:
        return JsonResponse({
            'authenticated': True,
            'user': {'id': request.user.id, 'username': request.user.username}
        })
    else:
        return JsonResponse({'authenticated': False})

@login_required
@csrf_exempt
def expense_list(request):
    """
    GET /api/expenses/ ->return JSON list of all expenses
    """
    if request.method == 'GET':
        query_set = Expenses.objects.filter(is_deleted=False).order_by('-date')
        data = []
        for exp in query_set:
            exp_dict = model_to_dict(exp)
            exp_dict['created_by'] = exp.created_by.username
            data.append(exp_dict)
        return JsonResponse(data, safe=False)
    
    if request.method == 'POST':
        try:
            body = json.loads(request.body)
            expense = Expenses.objects.create(
                amount      = body['amount'],
                date        = body['date'],
                category    = body['category'],
                description = body.get('description', ''),
                created_by = request.user
            )
            exp_dict = model_to_dict(expense)
            exp_dict['created_by'] = expense.created_by.username
            return JsonResponse(exp_dict, status=201)
        except(ValueError, KeyError) as e:
            return JsonResponse({"error": "Invalid data", "details":str(e)}, status=400)
        

    return HttpResponseNotAllowed(['GET','POST'])


@login_required
@csrf_exempt
def expense_detail(request, pk):
    try:
        expense = Expenses.objects.get(pk=pk)
    except Expenses.DoesNotExist:
        return JsonResponse({'error': 'Not found'}, status=404)
    

    if request.method == 'GET':
        exp_dict = model_to_dict(expense)
        exp_dict['created_by'] = expense.created_by.username
        return JsonResponse(exp_dict)

    if request.method == 'PUT':
        body = json.loads(request.body)
        expense.amount      = body.get('amount', expense.amount)
        expense.date        = body.get('date', expense.date)
        expense.category    = body.get('category', expense.category)
        expense.description = body.get('description', expense.description)
        expense.save()
        exp_dict = model_to_dict(expense)
        exp_dict['created_by'] = expense.created_by.username
        return JsonResponse(exp_dict)
    

    if request.method == 'DELETE':
        expense.is_deleted = True
        expense.save()
        return HttpResponse(status=204)
    
@login_required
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
    expenses = []
    for exp in query_set:
        exp_dict = model_to_dict(exp)
        exp_dict['created_by'] = exp.created_by.username
        expenses.append(exp_dict)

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
