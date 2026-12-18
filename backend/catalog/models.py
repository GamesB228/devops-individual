from django.db import models


class Category(models.Model):
    name = models.CharField("Назва", max_length=100, unique=True)
    slug = models.SlugField(unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Категорія"
        verbose_name_plural = "Категорії"

    def __str__(self):
        return self.name


class Brand(models.Model):
    name = models.CharField("Назва", max_length=100, unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Бренд"
        verbose_name_plural = "Бренди"

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField("Назва", max_length=200)
    slug = models.SlugField(unique=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    brand = models.ForeignKey(Brand, on_delete=models.PROTECT, related_name="products")
    description = models.TextField("Опис", blank=True)
    price = models.DecimalField("Ціна, грн", max_digits=10, decimal_places=2)
    stock = models.PositiveIntegerField("На складі", default=0)
    image_url = models.URLField("Зображення", blank=True)
    is_active = models.BooleanField("Активний", default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Товар"
        verbose_name_plural = "Товари"

    def __str__(self):
        return self.name
