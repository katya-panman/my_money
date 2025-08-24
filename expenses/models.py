from django.db import models
from django.contrib.auth.models import User


class Expenses(models.Model):
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        help_text="Amount in NIS (e.g. 1234.56)"
    )
    date = models.DateField(help_text="Date of expense")
    category = models.CharField(
        max_length=100,
        help_text="Category (e.g. Food, Transport)"
    )
    description = models.TextField(
        blank=True,
        help_text="Optional description"
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        help_text="User who created this expense"
    )
    is_deleted = models.BooleanField(
        default=False,
        help_text="Soft-delete flag; hidden when True"
    )


    def __str__(self):
        return f"{self.date} - {self.category}: ₪{self.amount}({self.created_by.username})"
