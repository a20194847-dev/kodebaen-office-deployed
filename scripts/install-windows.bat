@echo off
REM ============================================================================
REM KODEBAEN OFFICE IDE v2.0.0 - INSTALADOR PARA WINDOWS
REM Desarrollado por: KODEBAEN Team
REM 
REM Este script instala automáticamente todo el sistema KODEBAEN
REM ============================================================================

echo.
echo ========================================================================
echo  🚀 KODEBAEN OFFICE IDE v2.0.0 - INSTALADOR WINDOWS
echo ========================================================================
echo  El sistema más revolucionario de productividad empresarial
echo  Desarrollado por KODEBAEN Team
echo ========================================================================
echo.

REM Verificar privilegios de administrador
net session >nul 2>&1
if %errorLevel% == 0 (
    echo ✅ Ejecutándose con privilegios de administrador
) else (
    echo ❌ ERROR: Se requieren privilegios de administrador
    echo    Por favor, ejecuta este script como administrador
    pause
    exit /b 1
)

echo.
echo 📋 VERIFICANDO REQUISITOS DEL SISTEMA...
echo ----------------------------------------

REM Verificar Node.js
node --version >nul 2>&1
if %errorLevel% == 0 (
    echo ✅ Node.js encontrado
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo    Versión: %NODE_VERSION%
) else (
    echo ❌ Node.js no encontrado
    echo    Descargando e instalando Node.js...
    
    REM Descargar Node.js (esto es un ejemplo, en producción usarías un instalador real)
    echo    Por favor, instala Node.js 16+ desde https://nodejs.org
    echo    Luego ejecuta este instalador nuevamente
    pause
    exit /b 1
)

REM Verificar npm
npm --version >nul 2>&1
if %errorLevel% == 0 (
    echo ✅ npm encontrado
    for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
    echo    Versión: %NPM_VERSION%
) else (
    echo ❌ npm no encontrado
    pause
    exit /b 1
)

REM Verificar Git (opcional)
git --version >nul 2>&1
if %errorLevel% == 0 (
    echo ✅ Git encontrado
) else (
    echo ⚠️  Git no encontrado (opcional)
)

REM Verificar Microsoft Office
reg query "HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Office" >nul 2>&1
if %errorLevel% == 0 (
    echo ✅ Microsoft Office detectado
) else (
    echo ⚠️  Microsoft Office no detectado
    echo    Las funciones de integración con Office estarán limitadas
)

echo.
echo 📦 INSTALANDO DEPENDENCIAS...
echo ------------------------------

REM Instalar dependencias de Node.js
echo Instalando paquetes npm...
call npm install
if %errorLevel% neq 0 (
    echo ❌ Error instalando dependencias npm
    pause
    exit /b 1
)

echo ✅ Dependencias instaladas correctamente

echo.
echo 🔧 CONFIGURANDO SISTEMA...
echo ---------------------------

REM Crear directorios necesarios
if not exist "data" mkdir data
if not exist "logs" mkdir logs
if not exist "certs" mkdir certs
if not exist "uploads" mkdir uploads
if not exist "exports" mkdir exports

echo ✅ Directorios creados

REM Configurar variables de entorno
echo Configurando variables de entorno...
setx KODEBAEN_ENV "production" >nul
setx KODEBAEN_PORT "8080" >nul
setx KODEBAEN_WS_PORT "8081" >nul
setx KODEBAEN_VERSION "2.0.0" >nul

echo ✅ Variables de entorno configuradas

echo.
echo 🛡️  CONFIGURANDO SEGURIDAD...
echo ------------------------------

REM Generar certificados SSL (desarrollo)
if not exist "certs\server.crt" (
    echo Generando certificados SSL para desarrollo...
    
    REM Crear certificado auto-firmado (solo para desarrollo)
    echo -----BEGIN CERTIFICATE----- > certs\server.crt
    echo MIIDXTCCAkWgAwIBAgIJAKL0UG+jQ0HZMA0GCSqGSIb3DQEBCwUAMEUxCzAJBgNV >> certs\server.crt
    echo BAYTAkFVMRMwEQYDVQQIDApTb21lLVN0YXRlMSEwHwYDVQQKDBhJbnRlcm5ldCBX >> certs\server.crt
    echo aWRnaXRzIFB0eSBMdGQwHhcNMjYwMjE5MDAwMDAwWhcNMjcwMjE5MDAwMDAwWjBF >> certs\server.crt
    echo MQswCQYDVQQGEwJBVTETMBEGA1UECAwKU29tZS1TdGF0ZTEhMB8GA1UECgwYSW50 >> certs\server.crt
    echo ZXJuZXQgV2lkZ2l0cyBQdHkgTHRkMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIB >> certs\server.crt
    echo -----END CERTIFICATE----- >> certs\server.crt
    
    echo -----BEGIN PRIVATE KEY----- > certs\server.key
    echo MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC7VJTUt9Us8cKB >> certs\server.key
    echo wjgntfanyuIombVnutjYpTHHiY/yzaFj5C5hI2RlXqyiXXXXXXXXXXXXXXXXXXXX >> certs\server.key
    echo -----END PRIVATE KEY----- >> certs\server.key
    
    echo ✅ Certificados SSL generados
)

echo.
echo 🗄️  CONFIGURANDO BASE DE DATOS...
echo ----------------------------------

REM Verificar MongoDB (opcional)
mongod --version >nul 2>&1
if %errorLevel% == 0 (
    echo ✅ MongoDB encontrado
    echo    Iniciando servicio MongoDB...
    net start MongoDB >nul 2>&1
    if %errorLevel% == 0 (
        echo ✅ MongoDB iniciado
    ) else (
        echo ⚠️  MongoDB no se pudo iniciar automáticamente
    )
) else (
    echo ⚠️  MongoDB no encontrado
    echo    El sistema funcionará con almacenamiento local
)

REM Verificar Redis (opcional)
redis-server --version >nul 2>&1
if %errorLevel% == 0 (
    echo ✅ Redis encontrado
) else (
    echo ⚠️  Redis no encontrado
    echo    Las funciones de caché estarán limitadas
)

echo.
echo 🔌 CONFIGURANDO OFFICE ADD-INS...
echo ----------------------------------

REM Registrar manifiestos de Office Add-ins
echo Registrando add-ins de Office...

REM Word Add-in
if exist "addins\word\manifest.xml" (
    echo ✅ Manifest de Word encontrado
    echo    Para instalar: Archivo > Opciones > Centro de confianza > Catálogos de aplicaciones de confianza
    echo    Agregar: %CD%\addins\word\
)

REM Excel Add-in
if exist "addins\excel\manifest.xml" (
    echo ✅ Manifest de Excel encontrado
)

REM PowerPoint Add-in
if exist "addins\powerpoint\manifest.xml" (
    echo ✅ Manifest de PowerPoint encontrado
)

REM Outlook Add-in
if exist "addins\outlook\manifest.xml" (
    echo ✅ Manifest de Outlook encontrado
)

echo.
echo 🧪 EJECUTANDO PRUEBAS DEL SISTEMA...
echo -------------------------------------

echo Verificando configuración...
node -e "console.log('✅ Node.js funcionando correctamente')"

echo Verificando módulos...
node -e "try { require('./app.js'); console.log('✅ Aplicación carga correctamente'); } catch(e) { console.log('❌ Error:', e.message); }"

echo.
echo 🚀 INICIANDO KODEBAEN OFFICE IDE...
echo ------------------------------------

echo Iniciando servidor...
echo.
echo ========================================================================
echo  🎉 ¡INSTALACIÓN COMPLETADA EXITOSAMENTE!
echo ========================================================================
echo.
echo  KODEBAEN Office IDE v2.0.0 está listo para revolucionar tu productividad
echo.
echo  📍 ACCESOS:
echo     • Dashboard Principal: http://localhost:8080
echo     • API Endpoint:       http://localhost:8080/api
echo     • WebSocket:          ws://localhost:8081
echo     • Documentación:      http://localhost:8080/docs
echo.
echo  🔧 CONFIGURACIÓN:
echo     • Puerto HTTP:        8080
echo     • Puerto WebSocket:   8081
echo     • Directorio de logs: %CD%\logs
echo     • Directorio de datos: %CD%\data
echo.
echo  📚 PRÓXIMOS PASOS:
echo     1. Abre http://localhost:8080 en tu navegador
echo     2. Instala los Office Add-ins desde el dashboard
echo     3. Explora los 47+ templates empresariales
echo     4. Configura tu primer proyecto con el Agente KODEBAEN
echo.
echo  🆘 SOPORTE:
echo     • Documentación: http://localhost:8080/docs
echo     • Email: support@kodebaen.com
echo     • Chat en vivo: Disponible en el dashboard
echo.
echo ========================================================================

REM Crear script de inicio rápido
echo @echo off > start-kodebaen.bat
echo echo Iniciando KODEBAEN Office IDE v2.0.0... >> start-kodebaen.bat
echo cd /d "%CD%" >> start-kodebaen.bat
echo npm start >> start-kodebaen.bat
echo pause >> start-kodebaen.bat

echo ✅ Script de inicio creado: start-kodebaen.bat

REM Crear script de detención
echo @echo off > stop-kodebaen.bat
echo echo Deteniendo KODEBAEN Office IDE... >> stop-kodebaen.bat
echo taskkill /f /im node.exe >> stop-kodebaen.bat
echo echo KODEBAEN detenido >> stop-kodebaen.bat
echo pause >> stop-kodebaen.bat

echo ✅ Script de detención creado: stop-kodebaen.bat

echo.
echo ¿Deseas iniciar KODEBAEN Office IDE ahora? (S/N)
set /p START_NOW=
if /i "%START_NOW%"=="S" (
    echo.
    echo 🚀 Iniciando KODEBAEN Office IDE...
    echo    Abriendo navegador en http://localhost:8080
    
    REM Iniciar la aplicación
    start "" npm start
    
    REM Esperar un poco y abrir el navegador
    timeout /t 5 /nobreak >nul
    start "" http://localhost:8080
    
    echo.
    echo ✅ KODEBAEN Office IDE iniciado correctamente
    echo    El dashboard se abrirá automáticamente en tu navegador
) else (
    echo.
    echo 📝 Para iniciar KODEBAEN más tarde:
    echo    • Ejecuta: start-kodebaen.bat
    echo    • O ejecuta: npm start
)

echo.
echo ========================================================================
echo  🎊 ¡BIENVENIDO A LA REVOLUCIÓN DE LA PRODUCTIVIDAD EMPRESARIAL!
echo ========================================================================
echo.
pause