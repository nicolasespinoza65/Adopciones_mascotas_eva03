from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import Usuario

class UsuarioRegistroSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = Usuario
        fields = [
            'id', 'username', 'email', 'password', 'password_confirm',
            'first_name', 'last_name', 'rol', 'telefono', 'direccion',
            'ciudad', 'comuna', 'nombre_institucion', 'descripcion'
        ]
    
    def validate(self, data):
        # Validar que las contraseñas coincidan
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({
                'password_confirm': 'Las contraseñas no coinciden.'
            })
        
        # Validar que el email no esté registrado
        if Usuario.objects.filter(email=data['email']).exists():
            raise serializers.ValidationError({
                'email': 'Este correo electrónico ya está registrado.'
            })
        
        # Validar que el username no esté registrado
        if Usuario.objects.filter(username=data['username']).exists():
            raise serializers.ValidationError({
                'username': 'Este nombre de usuario ya está en uso.'
            })
        
        # Validación de contraseña robusta
        password = data['password']
        if not any(char.isdigit() for char in password):
            raise serializers.ValidationError({
                'password': 'La contraseña debe contener al menos un número.'
            })
        if not any(char.isupper() for char in password):
            raise serializers.ValidationError({
                'password': 'La contraseña debe contener al menos una mayúscula.'
            })
        if not any(char.islower() for char in password):
            raise serializers.ValidationError({
                'password': 'La contraseña debe contener al menos una minúscula.'
            })
        
        # Si es refugio, validar campos adicionales
        if data.get('rol') == 'refugio':
            if not data.get('nombre_institucion'):
                raise serializers.ValidationError({
                    'nombre_institucion': 'El nombre de la institución es requerido para refugios.'
                })
        
        return data
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        
        # Crear usuario
        usuario = Usuario.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            rol=validated_data.get('rol', 'adoptante'),
            telefono=validated_data.get('telefono', ''),
            direccion=validated_data.get('direccion', ''),
            ciudad=validated_data.get('ciudad', ''),
            comuna=validated_data.get('comuna', ''),
            nombre_institucion=validated_data.get('nombre_institucion', ''),
            descripcion=validated_data.get('descripcion', ''),
        )
        
        return usuario


class UsuarioLoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, data):
        username = data.get('username')
        password = data.get('password')
        
        if username and password:
            # Intentar autenticar
            user = authenticate(username=username, password=password)
            
            if user:
                if not user.is_active:
                    raise serializers.ValidationError(
                        'La cuenta ha sido desactivada.'
                    )
                if not user.activo:
                    raise serializers.ValidationError(
                        'Tu cuenta está inactiva. Contacta al administrador.'
                    )
                data['user'] = user
            else:
                raise serializers.ValidationError(
                    'Usuario o contraseña incorrectos.'
                )
        else:
            raise serializers.ValidationError(
                'Debe proporcionar usuario y contraseña.'
            )
        
        return data


class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'rol', 'telefono', 'direccion', 'ciudad', 'comuna',
            'foto_perfil', 'fecha_registro', 'activo',
            'nombre_institucion', 'descripcion', 'verificado'
        ]
        read_only_fields = ['id', 'fecha_registro', 'username', 'rol']
    
    def validate_email(self, value):
        usuario = self.instance
        if usuario and Usuario.objects.filter(email=value).exclude(id=usuario.id).exists():
            raise serializers.ValidationError('Este correo electrónico ya está en uso.')
        return value
    
    def update(self, instance, validated_data):
        # Actualizar campos básicos
        instance.first_name = validated_data.get('first_name', instance.first_name)
        instance.last_name = validated_data.get('last_name', instance.last_name)
        instance.email = validated_data.get('email', instance.email)
        instance.telefono = validated_data.get('telefono', instance.telefono)
        instance.direccion = validated_data.get('direccion', instance.direccion)
        instance.ciudad = validated_data.get('ciudad', instance.ciudad)
        instance.comuna = validated_data.get('comuna', instance.comuna)
        # Campos específicos de refugio
        if instance.rol == 'refugio':
            instance.nombre_institucion = validated_data.get('nombre_institucion', instance.nombre_institucion)
            instance.descripcion = validated_data.get('descripcion', instance.descripcion)
        # Manejar foto de perfil
        if 'foto_perfil' in validated_data:
            instance.foto_perfil = validated_data['foto_perfil']

        instance.save()
        return instance