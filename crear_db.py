import pymysql

# Conectar a RDS sin especificar base de datos
connection = pymysql.connect(
    host='adopcion-db.cjaip27brcib.us-east-1.rds.amazonaws.com',
    user='admin',
    password='leica666',
    port=3306
)

try:
    with connection.cursor() as cursor:
        # Crear la base de datos
        cursor.execute("CREATE DATABASE IF NOT EXISTS `adopcion_db`")
        print("Base de datos 'adopcion-db' creada exitosamente")
finally:
    connection.close()