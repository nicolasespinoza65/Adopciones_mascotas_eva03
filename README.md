# Sistema de Adopción de Mascotas

## Instalación Rápida

### Backend
```bash
pip install -r requirements.txt
python manage.py runserver
```

### Frontend (en otra terminal)
```bash
cd adopciones-react
npm install
npm start
```

## Si hay error de PowerShell 
    
Si sale error de "scripts deshabilitados" al intentar ejecutar cualquier npm, ya sea npm install o npm start, abrir PowerShell como admin y ejecutar:
```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## 🔑 Credenciales

Las credenciales estan subidas al ambiente mediante un word con mas informacion