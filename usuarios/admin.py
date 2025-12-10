# Register your models here.

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Usuario

@admin.register(Usuario)
class UsuarioAdmin(UserAdmin):
    list_display = ['username', 'email', 'rol', 'activo', 'verificado', 'fecha_registro']
    list_filter = ['rol', 'activo', 'verificado', 'fecha_registro']
    search_fields = ['username', 'email', 'first_name', 'last_name', 'nombre_institucion']
    
    fieldsets = UserAdmin.fieldsets + (
        ('Información Adicional', {
            'fields': ('rol', 'telefono', 'direccion', 'ciudad', 'comuna', 'foto_perfil', 'activo')
        }),
        ('Información de Refugio', {
            'fields': ('nombre_institucion', 'descripcion', 'documentacion', 'verificado')
        }),
    )
    
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Información Adicional', {
            'fields': ('email', 'rol', 'telefono', 'direccion', 'ciudad', 'comuna')
        }),
    )
