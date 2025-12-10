from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django.db.models import Q
from .models import Mascota
from .serializers import (
    MascotaListSerializer,
    MascotaDetalleSerializer,
    MascotaCreateSerializer,
    MascotaUpdateSerializer
)
from .models import SolicitudAdopcion
from .serializers import (
    SolicitudAdopcionCreateSerializer,
    SolicitudAdopcionSerializer,
    SolicitudAdopcionUpdateSerializer
)
from django.utils import timezone


class MascotaPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 50


@api_view(['GET'])
@permission_classes([AllowAny])
def listar_mascotas(request):
    mascotas = Mascota.objects.filter(activo=True, aprobado=True)
    
    # Filtros
    especie = request.query_params.get('especie', None)
    if especie:
        mascotas = mascotas.filter(especie=especie)
    
    edad = request.query_params.get('edad', None)
    if edad:
        mascotas = mascotas.filter(edad=edad)
    
    sexo = request.query_params.get('sexo', None)
    if sexo:
        mascotas = mascotas.filter(sexo=sexo)
    
    tamaño = request.query_params.get('tamaño', None)
    if tamaño:
        mascotas = mascotas.filter(tamaño=tamaño)
    
    ciudad = request.query_params.get('ciudad', None)
    if ciudad:
        mascotas = mascotas.filter(ciudad__icontains=ciudad)
    
    comuna = request.query_params.get('comuna', None)
    if comuna:
        mascotas = mascotas.filter(comuna__icontains=comuna)
    
    estado = request.query_params.get('estado', None)
    if estado:
        mascotas = mascotas.filter(estado=estado)
    else:
        
        mascotas = mascotas.filter(estado='disponible')
    
    buscar = request.query_params.get('buscar', None)
    if buscar:
        mascotas = mascotas.filter(
            Q(nombre__icontains=buscar) | 
            Q(descripcion__icontains=buscar) |
            Q(raza__icontains=buscar)
        )
    
   
    paginator = MascotaPagination()
    paginated_mascotas = paginator.paginate_queryset(mascotas, request)
    serializer = MascotaListSerializer(paginated_mascotas, many=True)
    
    return paginator.get_paginated_response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def detalle_mascota(request, id):
    """Obtener detalle completo de una mascota"""
    try:
        mascota = Mascota.objects.get(id=id, activo=True, aprobado=True)
        serializer = MascotaDetalleSerializer(mascota)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Mascota.DoesNotExist:
        return Response(
            {'error': 'Mascota no encontrada'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def crear_mascota(request):
    """Crear nueva publicación de mascota"""
    
    if request.user.rol != 'refugio':
        return Response(
            {'error': 'Solo los refugios pueden publicar mascotas'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    serializer = MascotaCreateSerializer(data=request.data)
    
    if serializer.is_valid():

        mascota = serializer.save(refugio=request.user, aprobado=False, activo=True) 
        
        detalle_serializer = MascotaDetalleSerializer(mascota)
        
        return Response({
            'mensaje': 'Mascota enviada para aprobación del administrador',
            'mascota': detalle_serializer.data
        }, status=status.HTTP_201_CREATED)
    
    return Response({
        'errores': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def actualizar_mascota(request, id):
    """Actualizar mascota existente"""
    
    try:
        mascota = Mascota.objects.get(id=id)
    except Mascota.DoesNotExist:
        return Response(
            {'error': 'Mascota no encontrada'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    
    if mascota.refugio != request.user:
        return Response(
            {'error': 'No tienes permiso para editar esta mascota'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    serializer = MascotaUpdateSerializer(mascota, data=request.data, partial=True)
    
    if serializer.is_valid():
        serializer.save()
        
        detalle_serializer = MascotaDetalleSerializer(mascota)
        
        return Response({
            'mensaje': 'Mascota actualizada exitosamente',
            'mascota': detalle_serializer.data
        }, status=status.HTTP_200_OK)
    
    return Response({
        'errores': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def eliminar_mascota(request, id):
    """Eliminar o desactivar mascota"""
    
    try:
        mascota = Mascota.objects.get(id=id)
    except Mascota.DoesNotExist:
        return Response(
            {'error': 'Mascota no encontrada'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if mascota.refugio != request.user and request.user.rol != 'administrador':
        return Response(
            {'error': 'No tienes permiso para eliminar esta mascota'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    mascota.eliminado = True
    mascota.activo = False
    mascota.save()
    
    return Response({
        'mensaje': 'Mascota eliminada exitosamente'
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def mis_mascotas(request):
    """Listar mascotas del refugio actual"""
    
    if request.user.rol != 'refugio':
        return Response(
            {'error': 'Solo los refugios pueden ver sus mascotas'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    mascotas = Mascota.objects.filter(refugio=request.user, eliminado=False)
    serializer = MascotaListSerializer(mascotas, many=True)
    
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def cambiar_estado_mascota(request, id):
    """Cambiar estado de mascota"""
    
    try:
        mascota = Mascota.objects.get(id=id)
    except Mascota.DoesNotExist:
        return Response(
            {'error': 'Mascota no encontrada'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if mascota.refugio != request.user:
        return Response(
            {'error': 'No tienes permiso para cambiar el estado de esta mascota'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    nuevo_estado = request.data.get('estado')
    
    if nuevo_estado not in ['disponible', 'reservado', 'adoptado']:
        return Response(
            {'error': 'Estado inválido'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    mascota.estado = nuevo_estado
    mascota.save()
    
    return Response({
        'mensaje': f'Estado cambiado a {nuevo_estado}',
        'estado': nuevo_estado
    }, status=status.HTTP_200_OK)
    

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def crear_solicitud(request):
    """
    Crear una nueva solicitud de adopción
    """
    if request.user.rol != 'adoptante':
        return Response(
            {'error': 'Solo los adoptantes pueden solicitar adopciones'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    serializer = SolicitudAdopcionCreateSerializer(
        data=request.data,
        context={'request': request}
    )
    
    if serializer.is_valid():
        solicitud = serializer.save(adoptante=request.user)
        
        # Serializar respuesta completa
        response_serializer = SolicitudAdopcionSerializer(solicitud)
        
        return Response({
            'mensaje': 'Solicitud enviada exitosamente',
            'solicitud': response_serializer.data
        }, status=status.HTTP_201_CREATED)
    
    return Response({
        'errores': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def mis_solicitudes(request):
    """
    Listar solicitudes del adoptante actual
    """
    if request.user.rol != 'adoptante':
        return Response(
            {'error': 'Solo los adoptantes pueden ver sus solicitudes'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    solicitudes = SolicitudAdopcion.objects.filter(adoptante=request.user)
    serializer = SolicitudAdopcionSerializer(solicitudes, many=True)
    
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def solicitudes_refugio(request):
    """
    Listar solicitudes recibidas por el refugio
    """
    if request.user.rol != 'refugio':
        return Response(
            {'error': 'Solo los refugios pueden ver las solicitudes'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Filtrar por estado si se proporciona
    estado = request.query_params.get('estado', None)
    
    solicitudes = SolicitudAdopcion.objects.filter(
        mascota__refugio=request.user
    )
    
    if estado:
        solicitudes = solicitudes.filter(estado=estado)
    
    serializer = SolicitudAdopcionSerializer(solicitudes, many=True)
    
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def detalle_solicitud(request, id):
    """
    Obtener detalle de una solicitud específica
    """
    try:
        solicitud = SolicitudAdopcion.objects.get(id=id)
    except SolicitudAdopcion.DoesNotExist:
        return Response(
            {'error': 'Solicitud no encontrada'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Verificar permisos
    if (request.user != solicitud.adoptante and 
        request.user != solicitud.mascota.refugio):
        return Response(
            {'error': 'No tienes permiso para ver esta solicitud'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    serializer = SolicitudAdopcionSerializer(solicitud)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def responder_solicitud(request, id):
    """
    Aprobar o rechazar una solicitud (solo refugio)
    """
    try:
        solicitud = SolicitudAdopcion.objects.get(id=id)
    except SolicitudAdopcion.DoesNotExist:
        return Response(
            {'error': 'Solicitud no encontrada'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Verificar que es el refugio dueño de la mascota
    if request.user != solicitud.mascota.refugio:
        return Response(
            {'error': 'No tienes permiso para responder esta solicitud'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Verificar que la solicitud esté pendiente
    if solicitud.estado != 'pendiente':
        return Response(
            {'error': 'Esta solicitud ya fue respondida'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    serializer = SolicitudAdopcionUpdateSerializer(
        solicitud,
        data=request.data,
        partial=True
    )
    
    if serializer.is_valid():
        serializer.save(fecha_respuesta=timezone.now())
        
        # Si fue aprobada, cambiar estado de la mascota a reservado
        if solicitud.estado == 'aprobada':
            solicitud.mascota.estado = 'reservado'
            solicitud.mascota.save()
        
        return Response({
            'mensaje': f'Solicitud {solicitud.estado}',
            'solicitud': SolicitudAdopcionSerializer(solicitud).data
        }, status=status.HTTP_200_OK)
    
    return Response({
        'errores': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def cancelar_solicitud(request, id):
    """
    Cancelar una solicitud pendiente
    """
    try:
        solicitud = SolicitudAdopcion.objects.get(id=id)
    except SolicitudAdopcion.DoesNotExist:
        return Response(
            {'error': 'Solicitud no encontrada'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Verificar que es el adoptante
    if request.user != solicitud.adoptante:
        return Response(
            {'error': 'No puedes cancelar esta solicitud'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    # cancelar solicitudes pendientes
    if solicitud.estado != 'pendiente':
        return Response(
            {'error': 'Solo se pueden cancelar solicitudes pendientes'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    solicitud.estado = 'cancelada'
    solicitud.save()
    
    return Response({
        'mensaje': 'Solicitud cancelada exitosamente'
    }, status=status.HTTP_200_OK)