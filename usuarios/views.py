from django.shortcuts import render

# Create your views here.

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.db.models import Count, Q
from datetime import datetime, timedelta
from django.contrib.auth import logout
from .serializers import (
    UsuarioRegistroSerializer,
    UsuarioLoginSerializer,
    UsuarioSerializer
)
from .models import Usuario


@api_view(['POST'])
@permission_classes([AllowAny])
def registro_view(request):
    serializer = UsuarioRegistroSerializer(data=request.data)
    
    if serializer.is_valid():
        usuario = serializer.save()
        
        # Crear token para el usuario
        token, created = Token.objects.get_or_create(user=usuario)
        
        # Serializar datos del usuario
        usuario_data = UsuarioSerializer(usuario).data
        
        return Response({
            'mensaje': 'Usuario registrado exitosamente',
            'token': token.key,
            'usuario': usuario_data
        }, status=status.HTTP_201_CREATED)
    
    return Response({
        'errores': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    
    serializer = UsuarioLoginSerializer(data=request.data)
    
    if serializer.is_valid():
        usuario = serializer.validated_data['user']
        
        # Obtener o crear token
        token, created = Token.objects.get_or_create(user=usuario)
        
        # Serializar datos del usuario
        usuario_data = UsuarioSerializer(usuario).data
        
        return Response({
            'mensaje': 'Inicio de sesión exitoso',
            'token': token.key,
            'usuario': usuario_data
        }, status=status.HTTP_200_OK)
    
    return Response({
        'errores': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    
    try:
        # Eliminar el token del usuario
        request.user.auth_token.delete()
        logout(request)
        
        return Response({
            'mensaje': 'Sesión cerrada exitosamente'
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            'error': 'Error al cerrar sesión'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def perfil_view(request):
    serializer = UsuarioSerializer(request.user)
    return Response(serializer.data, status=status.HTTP_200_OK)



@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def actualizar_perfil_view(request):
    usuario = request.user
    
    serializer = UsuarioSerializer(
        usuario, 
        data=request.data, 
        partial=True,
        context={'request': request}
    )
    
    if serializer.is_valid():
        if 'foto_perfil' in request.FILES:
            if usuario.foto_perfil:
                try:
                    usuario.foto_perfil.delete(save=False)
                except:
                    pass
        
        serializer.save()
        return Response({
            'mensaje': 'Perfil actualizado exitosamente',
            'usuario': serializer.data
        }, status=status.HTTP_200_OK)
        
    return Response({
        'errores': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)
    
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def estadisticas_admin(request):
    if request.user.rol != 'administrador':
        return Response(
            {'error': 'No tienes permisos para ver esta información'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    from mascotas.models import Mascota
    
    # Estadísticas de usuarios
    total_usuarios = Usuario.objects.count()
    usuarios_activos = Usuario.objects.filter(activo=True).count()
    total_adoptantes = Usuario.objects.filter(rol='adoptante').count()
    total_refugios = Usuario.objects.filter(rol='refugio').count()
    
    # Usuarios nuevos esta semana
    hace_una_semana = datetime.now() - timedelta(days=7)
    nuevos_usuarios = Usuario.objects.filter(date_joined__gte=hace_una_semana).count()
    
    # Estadísticas de mascotas
    total_mascotas = Mascota.objects.filter(activo=True).count()
    mascotas_disponibles = Mascota.objects.filter(estado='disponible', activo=True).count()
    mascotas_reservadas = Mascota.objects.filter(estado='reservado', activo=True).count()
    mascotas_adoptadas = Mascota.objects.filter(estado='adoptado', activo=True).count()
    
    # Mascotas pendientes de aprobación
    mascotas_pendientes = Mascota.objects.filter(aprobado=False, activo=True).count()
    
    # Mascotas publicadas esta semana
    nuevas_mascotas = Mascota.objects.filter(
        fecha_publicacion__gte=hace_una_semana,
        activo=True
    ).count()
    
    # Refugios más activos
    refugios_activos = Usuario.objects.filter(
        rol='refugio',
        activo=True
    ).annotate(
        num_mascotas=Count('mascotas')
    ).order_by('-num_mascotas')[:5]
    
    refugios_data = [
        {
            'id': r.id,
            'nombre': r.nombre_institucion or r.username,
            'mascotas_publicadas': r.num_mascotas,
            'ciudad': r.ciudad
        }
        for r in refugios_activos
    ]
    
    return Response({
        'usuarios': {
            'total': total_usuarios,
            'activos': usuarios_activos,
            'adoptantes': total_adoptantes,
            'refugios': total_refugios,
            'nuevos_esta_semana': nuevos_usuarios
        },
        'mascotas': {
            'total': total_mascotas,
            'disponibles': mascotas_disponibles,
            'reservadas': mascotas_reservadas,
            'adoptadas': mascotas_adoptadas,
            'pendientes_aprobacion': mascotas_pendientes,
            'nuevas_esta_semana': nuevas_mascotas
        },
        'refugios_activos': refugios_data
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def listar_usuarios_admin(request):
    if request.user.rol != 'administrador':
        return Response(
            {'error': 'No tienes permisos'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Filtros opcionales
    rol = request.query_params.get('rol', None)
    activo = request.query_params.get('activo', None)
    buscar = request.query_params.get('buscar', None)
    
    usuarios = Usuario.objects.all()
    
    if rol:
        usuarios = usuarios.filter(rol=rol)
    
    if activo is not None:
        usuarios = usuarios.filter(activo=activo.lower() == 'true')
    
    if buscar:
        usuarios = usuarios.filter(
            Q(username__icontains=buscar) |
            Q(email__icontains=buscar) |
            Q(first_name__icontains=buscar) |
            Q(last_name__icontains=buscar) |
            Q(nombre_institucion__icontains=buscar)
        )
    
    serializer = UsuarioSerializer(usuarios, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def cambiar_estado_usuario(request, user_id):
    if request.user.rol != 'administrador':
        return Response(
            {'error': 'No tienes permisos'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        usuario = Usuario.objects.get(pk=user_id)
    except Usuario.DoesNotExist:
        return Response(
            {'error': 'Usuario no encontrado'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # No permitir desactivar al propio administrador
    if usuario.id == request.user.id:
        return Response(
            {'error': 'No puedes desactivar tu propia cuenta'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    accion = request.data.get('accion')
    
    if accion == 'activar':
        usuario.activo = True
        usuario.is_active = True
        mensaje = 'Usuario activado'
    elif accion == 'desactivar':
        usuario.activo = False
        usuario.is_active = False
        mensaje = 'Usuario desactivado'
    else:
        return Response(
            {'error': 'Acción inválida'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    usuario.save()
    
    return Response({
        'mensaje': mensaje,
        'usuario': UsuarioSerializer(usuario).data
    }, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def eliminar_usuario(request, user_id):
    if request.user.rol != 'administrador':
        return Response(
            {'error': 'No tienes permisos'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        usuario = Usuario.objects.get(pk=user_id)
    except Usuario.DoesNotExist:
        return Response(
            {'error': 'Usuario no encontrado'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # No permitir eliminar al propio administrador
    if usuario.id == request.user.id:
        return Response(
            {'error': 'No puedes eliminar tu propia cuenta'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    username = usuario.username
    usuario.delete()
    
    return Response({
        'mensaje': f'Usuario {username} eliminado permanentemente'
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def mascotas_pendientes_admin(request):
    if request.user.rol != 'administrador':
        return Response(
            {'error': 'No tienes permisos'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    from mascotas.models import Mascota
    from mascotas.serializers import MascotaListSerializer
    
    mascotas = Mascota.objects.filter(aprobado=False, activo=True)
    serializer = MascotaListSerializer(mascotas, many=True)
    
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def moderar_mascota(request, mascota_id):
    if request.user.rol != 'administrador':
        return Response(
            {'error': 'No tienes permisos'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    from mascotas.models import Mascota
    
    try:
        mascota = Mascota.objects.get(pk=mascota_id)
    except Mascota.DoesNotExist:
        return Response(
            {'error': 'Mascota no encontrada'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    accion = request.data.get('accion')
    
    if accion == 'aprobar':
        mascota.aprobado = True
        mascota.activo = True
        mensaje = f'Publicación de {mascota.nombre} aprobada'
    elif accion == 'rechazar':
        mascota.aprobado = False
        mascota.activo = False
        mensaje = f'Publicación de {mascota.nombre} rechazada'
    else:
        return Response(
            {'error': 'Acción inválida'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    mascota.save()
    
    return Response({
        'mensaje': mensaje
    }, status=status.HTTP_200_OK)
    
    
@api_view(['GET'])
@permission_classes([AllowAny])
def listar_refugios(request):
    # Filtros opcionales
    ciudad = request.query_params.get('ciudad', None)
    buscar = request.query_params.get('buscar', None)
    
    refugios = Usuario.objects.filter(
        rol='refugio',
        activo=True
    )
    
    if ciudad:
        refugios = refugios.filter(ciudad__icontains=ciudad)
    
    if buscar:
        refugios = refugios.filter(
            Q(nombre_institucion__icontains=buscar) |
            Q(descripcion__icontains=buscar) |
            Q(ciudad__icontains=buscar)
        )
    
    
    from mascotas.models import Mascota
    
    refugios_data = []
    for refugio in refugios:
        mascotas_disponibles = Mascota.objects.filter(
            refugio=refugio,
            activo=True,
            aprobado=True,
            estado='disponible'
        ).count()
        
        refugio_serializado = UsuarioSerializer(refugio).data
        refugio_serializado['mascotas_disponibles'] = mascotas_disponibles
        refugios_data.append(refugio_serializado)
    
    return Response(refugios_data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([AllowAny])
def detalle_refugio(request, refugio_id):
    try:
        refugio = Usuario.objects.get(pk=refugio_id, rol='refugio', activo=True)
    except Usuario.DoesNotExist:
        return Response(
            {'error': 'Refugio no encontrado'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    from mascotas.models import Mascota
    from mascotas.serializers import MascotaListSerializer
    
    # Datos del refugio
    refugio_data = UsuarioSerializer(refugio).data
    
    # Mascotas del refugio
    mascotas = Mascota.objects.filter(
        refugio=refugio,
        activo=True,
        aprobado=True
    )
    
    # Estadísticas
    refugio_data['estadisticas'] = {
        'total_mascotas': mascotas.count(),
        'disponibles': mascotas.filter(estado='disponible').count(),
        'adoptadas': mascotas.filter(estado='adoptado').count()
    }
    
    # Mascotas disponibles
    mascotas_disponibles = mascotas.filter(estado='disponible')
    refugio_data['mascotas'] = MascotaListSerializer(mascotas_disponibles, many=True).data
    
    return Response(refugio_data, status=status.HTTP_200_OK)