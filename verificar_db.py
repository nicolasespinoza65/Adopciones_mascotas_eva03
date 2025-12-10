import pymysql

connection = pymysql.connect(
    host='adopcion-db.cjaip27brcib.us-east-1.rds.amazonaws.com',
    user='admin',
    password='leica666',
    port=3306
)

try:
    with connection.cursor() as cursor:
        # Listar todas las bases de datos
        cursor.execute("SHOW DATABASES")
        databases = cursor.fetchall()
        print("Bases de datos disponibles:")
        for db in databases:
            print(f"  - {db[0]}")
finally:
    connection.close()