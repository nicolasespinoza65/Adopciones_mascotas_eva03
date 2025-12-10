from django.db import models
from usuarios.models import Usuario

class Mascota(models.Model):
    ESPECIES = (
        ('perro', 'Perro'),
        ('gato', 'Gato'),
        ('otro', 'Otro'),
    )
    
    EDADES = (
        ('cachorro', 'Cachorro (0-1 año)'),
        ('adulto', 'Adulto (1-7 años)'),
        ('senior', 'Senior (7+ años)'),
    )
    
    ESTADOS = (
        ('disponible', 'Disponible'),
        ('reservado', 'Reservado'),
        ('adoptado', 'Adoptado'),
    )
    
    TAMAÑOS = (
        ('pequeño', 'Pequeño'),
        ('mediano', 'Mediano'),
        ('grande', 'Grande'),
    )
    
    SEXOS = (
        ('macho', 'Macho'),
        ('hembra', 'Hembra'),
    )
    
    # Información básica
    nombre = models.CharField(max_length=100)
    especie = models.CharField(max_length=20, choices=ESPECIES)
    raza = models.CharField(max_length=100, blank=True, null=True)
    edad = models.CharField(max_length=20, choices=EDADES)
    edad_aproximada = models.IntegerField(help_text="Edad en años", blank=True, null=True)
    sexo = models.CharField(max_length=10, choices=SEXOS)
    tamaño = models.CharField(max_length=20, choices=TAMAÑOS)
    
    # Descripción
    descripcion = models.TextField()
    historia = models.TextField(blank=True, null=True, help_text="Historia de la mascota")
    
    # Salud
    vacunado = models.BooleanField(default=False)
    esterilizado = models.BooleanField(default=False)
    desparasitado = models.BooleanField(default=False)
    problemas_salud = models.TextField(blank=True, null=True)
    
    # Características
    color = models.CharField(max_length=50, blank=True, null=True)
    peso = models.DecimalField(max_digits=5, decimal_places=2, blank=True, null=True, help_text="Peso en kg")
    
    # Comportamiento
    bueno_con_niños = models.BooleanField(default=False)
    bueno_con_perros = models.BooleanField(default=False)
    bueno_con_gatos = models.BooleanField(default=False)
    necesita_jardin = models.BooleanField(default=False)
    
    # Ubicación
    ciudad = models.CharField(max_length=100)
    comuna = models.CharField(max_length=100, blank=True, null=True)
    direccion = models.CharField(max_length=255, blank=True, null=True)
    
    # Imágenes
    foto_principal = models.ImageField(upload_to='mascotas/', blank=True, null=True)
    foto_2 = models.ImageField(upload_to='mascotas/', blank=True, null=True)
    foto_3 = models.ImageField(upload_to='mascotas/', blank=True, null=True)
    foto_4 = models.ImageField(upload_to='mascotas/', blank=True, null=True)
    
    # Estado y gestión
    estado = models.CharField(max_length=20, choices=ESTADOS, default='disponible')
    refugio = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='mascotas')
    
    # Fechas
    fecha_publicacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)
    
    # Control
    activo = models.BooleanField(default=True)
    aprobado = models.BooleanField(default=False)
    eliminado = models.BooleanField(default=False)
    
    class Meta:
        verbose_name = 'Mascota'
        verbose_name_plural = 'Mascotas'
        ordering = ['-fecha_publicacion']
    
    def __str__(self):
        return f"{self.nombre} - {self.get_especie_display()}"
    
    @property
    def tiene_fotos(self):
        """Verifica si tiene al menos una foto"""
        return bool(self.foto_principal or self.foto_2 or self.foto_3 or self.foto_4)


class SolicitudAdopcion(models.Model):
    ESTADOS_SOLICITUD = (
        ('pendiente', 'Pendiente'),
        ('aprobada', 'Aprobada'),
        ('rechazada', 'Rechazada'),
        ('cancelada', 'Cancelada'),
    )
    
    # Relaciones
    mascota = models.ForeignKey(
        Mascota, 
        on_delete=models.CASCADE, 
        related_name='solicitudes'
    )
    adoptante = models.ForeignKey(
        Usuario, 
        on_delete=models.CASCADE, 
        related_name='solicitudes_adopcion'
    )
    
    # Información de la solicitud
    mensaje = models.TextField(
        help_text="Mensaje del adoptante al refugio",
        blank=True,
        null=True
    )
    
    # Información del adoptante
    telefono_contacto = models.CharField(max_length=15)
    direccion_completa = models.TextField()
    experiencia_mascotas = models.TextField(
        help_text="Experiencia previa con mascotas",
        blank=True,
        null=True
    )
    
    # Estado y gestión
    estado = models.CharField(
        max_length=20, 
        choices=ESTADOS_SOLICITUD, 
        default='pendiente'
    )
    respuesta_refugio = models.TextField(
        blank=True,
        null=True,
        help_text="Respuesta del refugio"
    )
    
    # Fechas
    fecha_solicitud = models.DateTimeField(auto_now_add=True)
    fecha_respuesta = models.DateTimeField(blank=True, null=True)
    
    class Meta:
        verbose_name = 'Solicitud de Adopción'
        verbose_name_plural = 'Solicitudes de Adopción'
        ordering = ['-fecha_solicitud']
        # Evitar solicitudes duplicadas pendientes
        unique_together = [['mascota', 'adoptante', 'estado']]
    
    def __str__(self):
        return f"Solicitud de {self.adoptante.username} para {self.mascota.nombre}"
    
    def puede_solicitar(self):
        """Verifica si se puede hacer una nueva solicitud"""
        return not SolicitudAdopcion.objects.filter(
            mascota=self.mascota,
            adoptante=self.adoptante,
            estado='pendiente'
        ).exists()




