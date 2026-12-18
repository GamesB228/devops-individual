from decimal import Decimal

from django.core.management.base import BaseCommand

from catalog.models import Brand, Category, Product

CATEGORIES = [
    ("Смартфони", "smartphones"),
    ("Ноутбуки", "laptops"),
    ("Телевізори", "tv"),
    ("Побутова техніка", "appliances"),
    ("Аудіо", "audio"),
]

PRODUCTS = [
    ("Samsung Galaxy S25", "smartphones", "Samsung", "34999", 15,
     "6.2\" Dynamic AMOLED 2X, 12/256 ГБ, потрійна камера 50 Мп."),
    ("Apple iPhone 16", "smartphones", "Apple", "41999", 10,
     "6.1\" Super Retina XDR, чип A18, 128 ГБ."),
    ("Xiaomi Redmi Note 14 Pro", "smartphones", "Xiaomi", "13499", 25,
     "6.67\" AMOLED 120 Гц, 8/256 ГБ, 200 Мп камера."),
    ("Lenovo LOQ 15AHP9", "laptops", "Lenovo", "48999", 6,
     "Ryzen 7 8845HS, RTX 4060 8 ГБ, 16 ГБ DDR5, 1 ТБ SSD."),
    ("ASUS VivoBook 15", "laptops", "ASUS", "22999", 12,
     "Intel Core i5-1335U, 16 ГБ, 512 ГБ SSD, 15.6\" FHD."),
    ("Apple MacBook Air 13 M3", "laptops", "Apple", "52999", 4,
     "Чип M3, 8 ГБ, 256 ГБ SSD, Liquid Retina 13.6\"."),
    ("LG OLED55C4", "tv", "LG", "54999", 3,
     "55\" OLED 4K, 120 Гц, webOS, Dolby Vision."),
    ("Samsung UE50DU7100", "tv", "Samsung", "17999", 9,
     "50\" Crystal UHD 4K, Smart TV Tizen."),
    ("Bosch Serie 4 WAN28263UA", "appliances", "Bosch", "19999", 7,
     "Пральна машина 8 кг, 1400 об/хв, клас A."),
    ("Philips Airfryer XL HD9270", "appliances", "Philips", "5499", 20,
     "Мультипіч 6.2 л, 2000 Вт, Rapid Air."),
    ("Sony WH-1000XM5", "audio", "Sony", "13999", 0,
     "Бездротові навушники з активним шумозаглушенням."),
    ("JBL Charge 5", "audio", "JBL", "6299", 18,
     "Портативна колонка IP67, 20 годин роботи."),
]


class Command(BaseCommand):
    help = "Заповнює каталог демонстраційними товарами (ідемпотентно)"

    def handle(self, *args, **options):
        cats = {}
        for name, slug in CATEGORIES:
            cats[slug], _ = Category.objects.get_or_create(slug=slug, defaults={"name": name})
        created = 0
        for name, cat, brand, price, stock, desc in PRODUCTS:
            brand_obj, _ = Brand.objects.get_or_create(name=brand)
            slug = name.lower().replace(" ", "-").replace("\"", "").replace(".", "")
            _, was_created = Product.objects.get_or_create(
                slug=slug,
                defaults={
                    "name": name, "category": cats[cat], "brand": brand_obj,
                    "price": Decimal(price), "stock": stock, "description": desc,
                },
            )
            created += was_created
        self.stdout.write(self.style.SUCCESS(f"Seed done: {created} new products"))
