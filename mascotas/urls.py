from django.urls import path
from . import views

app_name = 'mascotas'

urlpatterns = [
    path('', views.listar_mascotas, name='listar'),
    path('<int:id>/', views.detalle_mascota, name='detalle'),
    path('crear/', views.crear_mascota, name='crear'),
    path('<int:id>/actualizar/', views.actualizar_mascota, name='actualizar'),
    path('<int:id>/eliminar/', views.eliminar_mascota, name='eliminar'),
    path('mis-mascotas/', views.mis_mascotas, name='mis_mascotas'),
    path('<int:id>/cambiar-estado/', views.cambiar_estado_mascota, name='cambiar_estado'),
    
    path('solicitudes/crear/', views.crear_solicitud, name='crear_solicitud'),
    path('solicitudes/mis-solicitudes/', views.mis_solicitudes, name='mis_solicitudes'),
    path('solicitudes/refugio/', views.solicitudes_refugio, name='solicitudes_refugio'),
    path('solicitudes/<int:id>/', views.detalle_solicitud, name='detalle_solicitud'),
    path('solicitudes/<int:id>/responder/', views.responder_solicitud, name='responder_solicitud'),
    path('solicitudes/<int:id>/cancelar/', views.cancelar_solicitud, name='cancelar_solicitud'),
]