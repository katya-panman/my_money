from django.urls import path
from .views import (expense_list,expense_detail, expenses_breakdown, 
                    user_login, user_signup, user_logout, current_user) 

urlpatterns = [
      path('auth/login/', user_login, name='login'),
      path('auth/signup/', user_signup, name='signup'),
      path('auth/logout/', user_logout, name='logout'),
      path('auth/user/', current_user, name='current-user'),
      path('expenses/', expense_list, name='expense-list'),
      path('expenses/<int:pk>/', expense_detail, name='expense-detail'),
      path('expenses/breakdown/', expenses_breakdown,
  name='expenses-breakdown'),
  ]
