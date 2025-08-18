from django.urls import path
from .views import expense_list,expense_detail, expenses_breakdown

urlpatterns = [
    path('expenses/', expense_list, name='expense-list'),
    path('expenses/<int:pk>/', expense_detail, name='expense-detail'),
    path('expenses/breakdown/', expenses_breakdown, name='expenses-breakdown'),
]