from rest_framework import viewsets, generics
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Institution, Season, CustomUser
from .serializers import InstitutionSerializer, SeasonSerializer, UserSerializer, CustomUserSerializer
from django.contrib.auth import get_user_model
from rest_framework.permissions import IsAuthenticated

@api_view(['POST'])
def activar_temporada(request, pk):
    try:
        # Desactivar todas las temporadas
        Season.objects.update(is_active=False)

        # Activar la temporada seleccionada
        season = Season.objects.get(pk=pk)
        season.is_active = True
        season.save()

        return Response({"mensaje": "Temporada activada correctamente"}, status=200)
    
    except Season.DoesNotExist:
        return Response({"error": "Temporada no encontrada"}, status=404)
    
    except Exception as e:
        return Response({"error": str(e)}, status=500)

class InstitutionViewSet(viewsets.ModelViewSet):
    queryset = Institution.objects.all()
    serializer_class = InstitutionSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context.update({"request": self.request})
        return context

class SeasonViewSet(viewsets.ModelViewSet):
    queryset = Season.objects.all().order_by('-start_date')
    serializer_class = SeasonSerializer

class InstitutionListCreateView(ListCreateAPIView):
    queryset = Institution.objects.all()
    serializer_class = InstitutionSerializer

class SeasonListCreateView(ListCreateAPIView):
    queryset = Season.objects.all()
    serializer_class = SeasonSerializer

class SeasonRetrieveUpdateDeleteView(RetrieveUpdateDestroyAPIView):
    queryset = Season.objects.all()
    serializer_class = SeasonSerializer

class UserViewSet(viewsets.ModelViewSet):
    queryset = CustomUser.objects.all()
    serializer_class = UserSerializer

class UserListCreateView(generics.ListCreateAPIView):
    queryset = CustomUser.objects.all()
    serializer_class = CustomUserSerializer

User = get_user_model()

class UserCreateView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = CustomUserSerializer

class CustomUserViewSet(viewsets.ModelViewSet):
    queryset = CustomUser.objects.all()
    serializer_class = CustomUserSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user_view(request):
    user = request.user
    return Response({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "role": getattr(user, 'role', None),  # ✅ usar 'role', no 'role_id'
        "institution": getattr(user, 'institution_id', None),  # si tenés FK a Institución
    })