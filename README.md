# 📚 Story Hub - Frontend

> Plataforma web para compartir y descubrir historias inspiradoras

[![Angular](https://img.shields.io/badge/Angular-16.2.10-red?logo=angular)](https://angular.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.1-blue?logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

## 🌟 Descripción

**Story Hub** es una aplicación web moderna que permite a los usuarios crear, compartir y descubrir historias inspiradoras. La plataforma ofrece una experiencia de usuario fluida con un diseño atractivo y funcionalidades completas de gestión de contenido.

### ✨ Características Principales

- 🔐 **Autenticación Segura**: Sistema de login y registro con validaciones robustas
- ✍️ **Editor de Historias**: Crea y edita tus historias con un editor intuitivo, enviando datos e imágenes directamente al backend
- 📖 **Exploración de Contenido**: Descubre historias de otros usuarios con renderizado de contenido optimizado
- 💬 **Sistema de Comentarios**: Interactúa con la comunidad
- 👤 **Gestión de Perfil**: Personaliza tu perfil y configuraciones
- 🔔 **Notificaciones**: Mantente al tanto de las interacciones
- 📱 **Diseño Responsive**: Experiencia óptima en todos los dispositivos con ajuste inteligente de elementos (tags, tarjetas)

## 🏗️ Arquitectura

El proyecto sigue una **arquitectura hexagonal** (Ports & Adapters) para garantizar:

- **Separación de responsabilidades**: Código organizado y mantenible
- **Testabilidad**: Componentes fáciles de probar
- **Escalabilidad**: Fácil de extender con nuevas funcionalidades
- **Independencia**: Lógica de negocio desacoplada de frameworks

### 📁 Estructura del Proyecto

```
src/app/
├── core/                    # Núcleo de la aplicación
│   ├── guards/             # Guards de autenticación y autorización
│   ├── interceptors/       # Interceptores HTTP
│   ├── models/             # Modelos de datos
│   └── service/            # Servicios de negocio
├── modules/                # Módulos de funcionalidades
│   ├── auth/              # Autenticación (login, registro)
│   └── pages/             # Páginas de la aplicación
│       ├── home/          # Página principal
│       ├── blog/          # Vista de historias
│       └── panel/         # Panel de usuario
├── shared/                 # Componentes y utilidades compartidas
│   ├── components/        # Componentes reutilizables
│   ├── pipes/             # Pipes personalizados
│   ├── validators/        # Validadores customizados
│   ├── mixins/            # Mixins para reutilización de lógica
│   └── constants/         # Constantes de la aplicación
└── assets/                # Recursos estáticos
```

## 🚀 Tecnologías

### Frontend Framework
- **Angular 16.2.10**: Framework principal
- **TypeScript 5.1**: Lenguaje de programación
- **RxJS**: Programación reactiva
- **FormData API**: Integración con backend para carga de archivos binarios (imágenes)

### Estilos
- **TailwindCSS**: Framework CSS utility-first
- **Animate.css**: Animaciones CSS
- **Unicons**: Librería de iconos

### Herramientas de Desarrollo
- **Angular CLI**: Herramienta de línea de comandos
- **ESLint**: Linter de código
- **SonarQube**: Análisis de calidad de código

## 📋 Requisitos Previos

- **Node.js**: >= 18.x
- **npm**: >= 9.x
- **Angular CLI**: 16.2.10

## 🛠️ Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/AnthonyAvellaneda10/fe-hexagonal-story-hub.git
   cd fe-hexagonal-story-hub
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   
   Crea un archivo de configuración para la API en `src/environments/`:
   ```typescript
   // environment.development.ts
   export const environment = {
     production: false,
     apiUrl: 'http://localhost:8080/api'
   };
   ```

4. **Iniciar servidor de desarrollo**
   ```bash
   npm start
   # o
   ng serve
   ```

5. **Abrir en el navegador**
   
   Navega a `http://localhost:4200/`

## 📦 Scripts Disponibles

```bash
# Desarrollo
npm start              # Inicia servidor de desarrollo
ng serve              # Alternativa con Angular CLI

# Construcción
npm run build         # Build de producción
ng build              # Build con Angular CLI

# Pruebas
npm test              # Ejecuta tests unitarios
ng test               # Tests con Karma

# Linting
npm run lint          # Analiza código con ESLint

# Análisis
npm run sonar         # Ejecuta análisis de SonarQube
```

## 🎨 Componentes Destacados

### Componentes Compartidos

- **AuthLayoutComponent**: Layout común para páginas de autenticación
- **FormFieldComponent**: Campo de formulario reutilizable con validaciones
- **PasswordFieldComponent**: Campo de contraseña con toggle de visibilidad
- **LoadingButtonComponent**: Botón con estado de carga
- **ToastComponent**: Notificaciones toast
- **ModalComponent**: Diálogos modales reutilizables

### Validadores Personalizados

- **PasswordValidators**: Validación de fortaleza de contraseña
- **EmailValidators**: Validación de email con protección XSS
- **NameValidators**: Validación de nombres

## 🔒 Seguridad

El proyecto implementa múltiples capas de seguridad:

- ✅ **Sanitización automática**: Protección contra XSS
- ✅ **Validación de formularios**: Validaciones client-side robustas
- ✅ **Interceptores HTTP**: Manejo seguro de tokens
- ✅ **Guards de rutas**: Protección de rutas autenticadas
- ✅ **Análisis de código**: SonarQube para detectar vulnerabilidades

## 🤝 Buenas Prácticas Implementadas

- ✅ **DRY (Don't Repeat Yourself)**: Código reutilizable y componentes compartidos
- ✅ **SOLID**: Principios de diseño orientado a objetos
- ✅ **Conventional Commits**: Commits semánticos y descriptivos
- ✅ **TypeScript Strict**: Tipado estricto para mayor seguridad
- ✅ **Responsive Design**: Mobile-first approach
- ✅ **Accesibilidad**: Atributos ARIA y navegación por teclado

## 📱 Responsive Design

La aplicación está optimizada para:

- 📱 **Mobile**: 320px - 767px
- 📱 **Tablet**: 768px - 1023px
- 💻 **Desktop**: 1024px+

## 🌐 Navegación

### Rutas Públicas
- `/` - Página principal
- `/login` - Iniciar sesión
- `/register` - Crear cuenta
- `/blog/:slug` - Ver historia

### Rutas Protegidas
- `/panel/dashboard` - Panel de usuario
- `/panel/dashboard/editor` - Editor de historias
- `/panel/dashboard/list-blogs` - Mis historias
- `/panel/settings/edit-profile` - Editar perfil
- `/panel/settings/change-password` - Cambiar contraseña

## 🔄 Estado de la Aplicación

La gestión de estado se realiza mediante:

- **RxJS BehaviorSubjects**: Para estado compartido
- **Services**: Servicios singleton para datos globales
- **Local Storage**: Persistencia de sesión

## 🐛 Debugging

Para debugging en desarrollo:

```bash
# Modo desarrollo con source maps
ng serve --source-map

# Modo producción local
ng build --configuration production
```

## 📈 Métricas de Calidad

- **Code Coverage**: Objetivo > 80%
- **Duplicación**: < 3%
- **Complejidad Ciclomática**: < 10
- **Security Hotspots**: 0

## 🤝 Contribución

Este es un proyecto personal, pero las sugerencias son bienvenidas:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'feat: add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 👨‍💻 Autor

**Anthony Avellaneda**

- GitHub: [@AnthonyAvellaneda10](https://github.com/AnthonyAvellaneda10)

## 🙏 Agradecimientos

- Angular Team por el excelente framework
- Comunidad de TailwindCSS
- Todos los contribuidores de las librerías utilizadas

---

⭐ Si te gusta este proyecto, ¡dale una estrella en GitHub!
