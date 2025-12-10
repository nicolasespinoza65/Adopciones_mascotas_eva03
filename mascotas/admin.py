from django.contrib import admin
from .models import Mascota

@admin.register(Mascota)
class MascotaAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'especie', 'edad', 'sexo', 'estado', 'refugio', 'ciudad', 'fecha_publicacion', 'activo', 'aprobado']
    list_filter = ['especie', 'edad', 'sexo', 'estado', 'tamaño', 'activo', 'aprobado', 'fecha_publicacion']
    search_fields = ['nombre', 'descripcion', 'raza', 'ciudad', 'comuna']
    list_editable = ['estado', 'activo', 'aprobado']
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('nombre', 'especie', 'raza', 'edad', 'edad_aproximada', 'sexo', 'tamaño', 'color', 'peso')
        }),
        ('Descripción', {
            'fields': ('descripcion', 'historia')
        }),
        ('Salud', {
            'fields': ('vacunado', 'esterilizado', 'desparasitado', 'problemas_salud')
        }),
        ('Comportamiento', {
            'fields': ('bueno_con_niños', 'bueno_con_perros', 'bueno_con_gatos', 'necesita_jardin')
        }),
        ('Ubicación', {
            'fields': ('ciudad', 'comuna', 'direccion')
        }),
        ('Imágenes', {
            'fields': ('foto_principal', 'foto_2', 'foto_3', 'foto_4')
        }),
        ('Gestión', {
            'fields': ('refugio', 'estado', 'activo', 'aprobado')
        }),
    )
    
    readonly_fields = ['fecha_publicacion', 'fecha_actualizacion']