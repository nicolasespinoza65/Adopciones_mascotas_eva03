from django.urls import path
from . import views

app_name = 'usuarios'

urlpatterns = [
    path('registro/', views.registro_view, name='registro'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('perfil/', views.perfil_view, name='perfil'),
    path('perfil/actualizar/', views.actualizar_perfil_view, name='actualizar_perfil'),
    
    #Rutas administrador
    path('admin/estadisticas/', views.estadisticas_admin, name='estadisticas_admin'),
    path('admin/usuarios/', views.listar_usuarios_admin, name='listar_usuarios_admin'),
    path('admin/usuarios/<int:user_id>/estado/', views.cambiar_estado_usuario, name='cambiar_estado_usuario'),
    path('admin/usuarios/<int:user_id>/eliminar/', views.eliminar_usuario, name='eliminar_usuario'),
    path('admin/mascotas/pendientes/', views.mascotas_pendientes_admin, name='mascotas_pendientes_admin'),
    path('admin/mascotas/<int:mascota_id>/moderar/', views.moderar_mascota, name='moderar_mascota'),
    
    #Rutas refugio
    path('refugios/', views.listar_refugios, name='listar_refugios'),
    path('refugios/<int:refugio_id>/', views.detalle_refugio, name='detalle_refugio'),
]
