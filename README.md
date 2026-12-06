# Parcial 3 - API RESTful de Eventos y Reservas (NestJS + MySQL + JWT)

Proyecto base para el **Parcial 3 de Programación Backend**, desarrollado con **NestJS**, **TypeORM** conectado a **MySQL** mediante `ConfigService`, validación de DTOs con `class-validator`, autenticación y autorización con **JWT** (`Passport`), semilla automática de administrador y documentación interactiva con **Swagger**.

---

## Descripción del Proyecto

La API implementa un sistema de **Gestión de Eventos y Reservas** con control de acceso basado en usuarios y roles (`ADMIN` y `USER`):

- **Autenticación (`/api/auth`)**: Registro de usuarios (`USER`), inicio de sesión con emisión de token JWT y consulta del perfil autenticado.
- **Usuarios (`/api/usuarios`)**: Listado administrativo de usuarios (protegido para `ADMIN`) y semilla automática del administrador inicial desde `.env`.
- **Eventos (`/api/eventos`)**: Consulta pública de eventos activos y creación de eventos (protegida para `ADMIN`).
- **Reservas (`/api/reservas`)**: Creación de reservas para usuarios autenticados (descontando cupos del evento) y listado general de reservas para `ADMIN`.

---

## Modelo Entidad-Relación (ER)

El modelo cuenta con **3 entidades principales** implementadas con TypeORM:

```mermaid
erDiagram
    USUARIO ||--o{ RESERVA : "realiza"
    EVENTO ||--o{ RESERVA : "recibe"

    USUARIO {
        int id PK
        string nombre
        string email UK
        string password
        enum rol
        boolean activo
        datetime created_at
        datetime updated_at
    }

    EVENTO {
        int id PK
        string titulo
        text descripcion
        datetime fecha
        string lugar
        int cupos
        boolean activo
        datetime created_at
        datetime updated_at
    }

    RESERVA {
        int id PK
        string codigo UK
        int cantidad_personas
        enum estado
        int usuario_id FK
        int evento_id FK
        datetime created_at
        datetime updated_at
    }
```

---

## Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto (puedes guiarte con `.env.example`) con las siguientes variables:

```env
PORT=3000 # Render la define automaticamente; no agregarla en sus variables

# Base de datos MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_NAME=parcial_eventos_db
DB_SSL=false
DB_SSL_CA=
DB_SYNC=false
DB_LOGGING=false

# Autenticación JWT
JWT_SECRET=
JWT_EXPIRES_IN=1h

# Semilla de administrador inicial
ADMIN_NOMBRE=
ADMIN_EMAIL=admin@eventos.com
ADMIN_PASSWORD=
```

> Al iniciar la aplicación, si no existe ningún usuario con rol `ADMIN`, se creará automáticamente el administrador inicial usando `ADMIN_NOMBRE`, `ADMIN_EMAIL` y `ADMIN_PASSWORD` para que puedas iniciar sesión en `POST /api/auth/login`.

Genera un valor aleatorio y privado para `JWT_SECRET` (por ejemplo, con un
generador criptográfico); no reutilices una clave de ejemplo ni la subas al
repositorio.

En Render, configura `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD` y
`DB_NAME` con los datos de conexión **públicos** de Railway (TCP Proxy), ya que
Render no puede usar el dominio privado de Railway. Configura también
`JWT_SECRET`, `JWT_EXPIRES_IN`, `ADMIN_NOMBRE`, `ADMIN_EMAIL` y
`ADMIN_PASSWORD`; activa `DB_SSL=true` y `DB_SSL_CA` con el certificado CA
codificado en Base64 para el TCP público de Railway. No incluyas `PORT`, porque
Render la proporciona.

Para crear las tablas iniciales, inicia una vez con `DB_SYNC=true`. Cuando el
arranque haya terminado correctamente, cambia `DB_SYNC=false` y vuelve a
desplegar. No dejes la sincronización automática habilitada en producción.

---

## Instalación y Ejecución Local

1. Instalar dependencias:

```bash
npm install
```

2. Asegurarse de tener una base de datos MySQL creada (por ejemplo, `parcial_eventos_db`) y configurada en `.env`.

3. Ejecutar el servidor en modo desarrollo:

```bash
npm run start:dev
```

4. Acceder a la documentación de **Swagger**:

```text
http://localhost:3000/api/docs
```

---

## Endpoints Disponibles

| Módulo | Método | Ruta | Descripción | Acceso |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Registrar un nuevo usuario (`USER`) | Público |
| **Auth** | `POST` | `/api/auth/login` | Iniciar sesión y obtener `access_token` | Público |
| **Auth** | `GET` | `/api/auth/profile` | Obtener perfil del usuario autenticado | JWT |
| **Usuarios** | `GET` | `/api/usuarios` | Listar todos los usuarios | JWT + `ADMIN` |
| **Eventos** | `GET` | `/api/eventos` | Listar eventos activos | Público |
| **Eventos** | `POST` | `/api/eventos` | Crear un nuevo evento | JWT + `ADMIN` |
| **Reservas** | `POST` | `/api/reservas` | Crear una reserva para un evento | JWT |
| **Reservas** | `GET` | `/api/reservas` | Listar todas las reservas | JWT + `ADMIN` |

---

## Caso Práctico del Parcial

Para completar este parcial debes realizar los siguientes dos puntos:

1. **Despliegue de la API**:
   - Seguir paso a paso el video visto en la práctica de clase para realizar el despliegue de esta API junto con su base de datos MySQL y sus respectivas variables de entorno.

2. **Implementación de un Endpoint Adicional (Protegido por Autenticación y Autorización)**:
   - Debes implementar el siguiente endpoint adicional en el módulo de **Reservas**, **obligatoriamente protegido por autenticación (`JwtAuthGuard`) y autorización (`RolesGuard` + validación de propietario o rol)**:
     - **`PATCH /api/reservas/:id/cancelar`**: Cancelar una reserva existente (`estado = CANCELADA`).
   - **Requisitos mínimos del endpoint**:
     - Protegido con `@UseGuards(JwtAuthGuard, RolesGuard)` y `@Roles(Rol.USER, Rol.ADMIN)`.
     - Validar que la reserva exista y que únicamente el **usuario propietario** de la reserva o un **`ADMIN`** pueda cancelarla (de lo contrario lanzar `ForbiddenException`).
     - Validar que la reserva no haya sido cancelada previamente y restaurar los `cupos` al evento correspondiente.
     - Documentar correctamente el endpoint en **Swagger** (`@ApiBearerAuth()`, `@ApiOperation()`, `@ApiResponse()`).
