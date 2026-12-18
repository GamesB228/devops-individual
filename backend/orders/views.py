import uuid

from django.contrib.auth import authenticate
from rest_framework import generics, mixins, permissions, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response

from .models import Order
from .serializers import OrderSerializer, RegisterSerializer


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "username": user.username},
                        status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def login_view(request):
    user = authenticate(username=request.data.get("username"),
                        password=request.data.get("password"))
    if user is None:
        return Response({"detail": "Невірний логін або пароль"},
                        status=status.HTTP_400_BAD_REQUEST)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "username": user.username})


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def me_view(request):
    return Response({"username": request.user.username, "email": request.user.email,
                     "is_staff": request.user.is_staff})


class OrderViewSet(mixins.CreateModelMixin, mixins.ListModelMixin,
                   mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items__product")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"])
    def pay(self, request, pk=None):
        """Імітація платіжного шлюзу: тестова картка 4242... — успіх, інші — відмова."""
        order = self.get_object()
        if order.status != Order.Status.NEW:
            return Response({"detail": "Замовлення вже оплачене або закрите"},
                            status=status.HTTP_400_BAD_REQUEST)
        card = str(request.data.get("card_number", "")).replace(" ", "")
        if not card.startswith("4242") or len(card) != 16:
            return Response({"detail": "Платіж відхилено банком"},
                            status=status.HTTP_402_PAYMENT_REQUIRED)
        order.status = Order.Status.PAID
        order.payment_ref = f"PAY-{uuid.uuid4().hex[:12].upper()}"
        order.save(update_fields=["status", "payment_ref"])
        return Response(OrderSerializer(order).data)
