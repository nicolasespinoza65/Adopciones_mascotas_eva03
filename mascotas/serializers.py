from rest_framework import serializers
from .models import Mascota
from .models import SolicitudAdopcion
from usuarios.serializers import UsuarioSerializer

class MascotaListSerializer(serializers.ModelSerializer):
    
    refugio_nombre = serializers.CharField(source='refugio.nombre_institucion', read_only=True)
    refugio_ciudad = serializers.CharField(source='refugio.ciudad', read_only=True)
    
    class Meta:
        model = Mascota
        fields = [
            'id', 'nombre', 'especie', 'raza', 'edad', 'sexo', 'tamaño',
            'ciudad', 'comuna', 'foto_principal', 'estado', 'descripcion',
            'refugio_nombre', 'refugio_ciudad', 'fecha_publicacion', 'aprobado', 'activo'
        ]


class MascotaDetalleSerializer(serializers.ModelSerializer):

    refugio = UsuarioSerializer(read_only=True)
    
    class Meta:
        model = Mascota
        fields = '__all__'
        read_only_fields = ['refugio', 'fecha_publicacion', 'fecha_actualizacion']


class MascotaCreateSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = Mascota
        exclude = ['refugio', 'fecha_publicacion', 'fecha_actualizacion', 'aprobado']
    
    def validate(self, data):
        # Validación de términos prohibidos
        terminos_prohibidos = ['venta', 'vender', 'precio', 'compra', 'comprar', 'costo', '$', 'pesos', 'dolares']
        
        descripcion = data.get('descripcion', '').lower()
        historia = data.get('historia', '').lower()
        
        for termino in terminos_prohibidos:
            if termino in descripcion or termino in historia:
                raise serializers.ValidationError({
                    'descripcion': f'No se permiten publicaciones con términos relacionados a venta. Detectado: "{termino}"'
                })
        
        if not data.get('nombre'):
            raise serializers.ValidationError({'nombre': 'El nombre es obligatorio'})
        
        if not data.get('descripcion') or len(data.get('descripcion', '')) < 20:
            raise serializers.ValidationError({
                'descripcion': 'La descripción debe tener al menos 20 caracteres'
            })
        
        return data
    
    def create(self, validated_data):
        validated_data['aprobado'] = False
        return super().create(validated_data)


class MascotaUpdateSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = Mascota
        fields = [
            'nombre', 'descripcion', 'historia', 'vacunado', 'esterilizado',
            'desparasitado', 'problemas_salud', 'estado', 'bueno_con_niños',
            'bueno_con_perros', 'bueno_con_gatos', 'necesita_jardin'
        ]


class SolicitudAdopcionCreateSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = SolicitudAdopcion
        fields = [
            'mascota',
            'mensaje',
            'telefono_contacto',
            'direccion_completa',
            'experiencia_mascotas'
        ]
    
    def validate_mascota(self, value):
        
        if value.estado != 'disponible':
            raise serializers.ValidationError(
                'Esta mascota no está disponible para adopción.'
            )
        return value
    
    def validate(self, data):
        
        user = self.context['request'].user
        mascota = data['mascota']
        
        if SolicitudAdopcion.objects.filter(
            mascota=mascota,
            adoptante=user,
            estado='pendiente'
        ).exists():
            raise serializers.ValidationError(
                'Ya tienes una solicitud pendiente para esta mascota.'
            )
        
        return data


class SolicitudAdopcionSerializer(serializers.ModelSerializer):
    
    mascota = MascotaListSerializer(read_only=True)
    adoptante = UsuarioSerializer(read_only=True)
    
    class Meta:
        model = SolicitudAdopcion
        fields = [
            'id',
            'mascota',
            'adoptante',
            'mensaje',
            'telefono_contacto',
            'direccion_completa',
            'experiencia_mascotas',
            'estado',
            'respuesta_refugio',
            'fecha_solicitud',
            'fecha_respuesta'
        ]
        read_only_fields = ['id', 'fecha_solicitud', 'fecha_respuesta']


class SolicitudAdopcionUpdateSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = SolicitudAdopcion
        fields = ['estado', 'respuesta_refugio']
    
    def validate_estado(self, value):
        
        if value not in ['aprobada', 'rechazada']:
            raise serializers.ValidationError(
                'El estado debe ser "aprobada" o "rechazada".'
            )
        return value