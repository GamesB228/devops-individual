from django.conf import settings
from django.db import models

from catalog.models import Product


class Order(models.Model):
    class Status(models.TextChoices):
        NEW = "new", "Нове"
        PAID = "paid", "Оплачене"
        SHIPPED = "shipped", "Відправлене"
        DONE = "done", "Виконане"
        CANCELLED = "cancelled", "Скасоване"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name="orders")
    full_name = models.CharField("ПІБ", max_length=150)
    phone = models.CharField("Телефон", max_length=30)
    address = models.CharField("Адреса доставки", max_length=255)
    status = models.CharField("Статус", max_length=20, choices=Status.choices,
                              default=Status.NEW)
    total = models.DecimalField("Сума", max_digits=12, decimal_places=2, default=0)
    payment_ref = models.CharField("Ідентифікатор платежу", max_length=64, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Замовлення"
        verbose_name_plural = "Замовлення"

    def __str__(self):
        return f"Замовлення #{self.pk}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        verbose_name = "Позиція"
        verbose_name_plural = "Позиції"

    def __str__(self):
        return f"{self.product} x {self.quantity}"
