from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from django.conf.urls.static import static
from django.conf import settings
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from gestion.views import (
    InstitutionViewSet,
    SeasonViewSet,
    InstitutionListCreateView,
    SeasonListCreateView,
    SeasonRetrieveUpdateDeleteView,
    activar_temporada,
    UserViewSet,
    UserListCreateView,
    UserCreateView,
    CustomUserViewSet,
    current_user_view,
)



router = DefaultRouter()
router.register(r'institutions', InstitutionViewSet)
router.register(r'seasons', SeasonViewSet)
router.register(r'users', UserViewSet)
router.register(r'usuarios', CustomUserViewSet, basename='usuarios')


urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Rutas de DRF con router
    path('api/', include(router.urls)),

    # Endpoints adicionales
    path('api/institutions/', InstitutionListCreateView.as_view(), name='institution-list-create'),
    path('api/season/', SeasonListCreateView.as_view(), name='season-list-create'),
    path('api/season/<int:pk>/', SeasonRetrieveUpdateDeleteView.as_view(), name='season-detail'),
    path('season/<int:pk>/activar/', activar_temporada, name='activar_temporada'),

    path('api/usuarios/create/', UserCreateView.as_view(), name='user-create'),
    path('api/usuarios/me/', current_user_view, name='current_user'),

    # JWT
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
