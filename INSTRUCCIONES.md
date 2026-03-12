# Sistema de Presentación con Videos - Instrucciones de Uso

## Instalación y Configuración

### Requisitos
- Node.js 18+ instalado
- Navegador moderno (Chrome, Firefox, Edge)

### Instalación
```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

El servidor se iniciará en `https://localhost:5173/slides/`

## Características Principales

### 🎬 Reproducción de Videos con Autoplay y Sonido
- **YouTube**: Autoplay con sonido automático
- **TikTok**: Autoplay con sonido (embebido)
- **MP4 locales**: Autoplay con política de fallback (intenta con sonido, si falla usa muted y luego activa sonido)
- **Playlist automática**: Los videos se reproducen en secuencia

### 📊 Presentación PDF
- **Autoplay de diapositivas**: Cambio automático configurable (3-10 segundos)
- **Controles manuales**:
  - Pausar/Reproducir (⏸/▶)
  - Navegar anterior/siguiente (◀/▶)
  - Contador de páginas
- **Controles auto-ocultables**: Se esconden después de 3 segundos de inactividad

### 💾 Persistencia de Configuración
Toda la configuración se guarda automáticamente en localStorage:
- URLs de videos
- Índice de video actual
- Archivo PDF seleccionado
- Intervalo de diapositivas
- Ancho de paneles
- Estado del panel de control

## Configuración para Servidor Local

### Políticas de Autoplay
El proyecto está configurado para funcionar en servidores locales con políticas permisivas de autoplay:

1. **HTTPS habilitado**: El servidor usa certificados SSL autofirmados
2. **Headers configurados**: Permisos de autoplay y fullscreen
3. **Host expuesto**: Accesible desde cualquier dispositivo en la red local

### Acceso desde otros dispositivos
```bash
# Ver la IP de tu servidor
npm run dev

# Acceder desde otro dispositivo en la misma red:
https://[TU-IP-LOCAL]:5173/slides/
```

## Uso de la Interfaz

### Panel de Control
- **Doble clic** en el área de presentación: Mostrar/ocultar panel
- **Triple clic** en cualquier lugar: Pantalla completa
- **Arrastrar divisor central**: Redimensionar paneles

### Agregar Videos
1. Pegar URL de YouTube, TikTok o ruta de MP4 local
2. Presionar "Add Video"
3. Los videos se guardan automáticamente

### Formatos soportados:
- **YouTube**:
  - `https://www.youtube.com/watch?v=VIDEO_ID`
  - `https://youtu.be/VIDEO_ID`
  - `https://www.youtube.com/shorts/VIDEO_ID`
- **TikTok**:
  - `https://www.tiktok.com/@user/video/VIDEO_ID`
  - ID directo del video
- **MP4 locales**:
  - Colocar archivos en la carpeta `/public/`
  - Usar ruta: `/slides/archivo.mp4`

### Cargar Presentación PDF
1. Click en "Upload Presentation (PDF)"
2. Seleccionar archivo PDF
3. Ajustar intervalo de cambio (3-10 segundos)

## Solución de Problemas

### Videos no tienen sonido
- **Chrome**: Abrir `chrome://settings/content/sound` y agregar el sitio a excepciones
- **Firefox**: Click en el ícono de candado en la barra de direcciones y permitir autoplay con sonido
- **Edge**: Similar a Chrome

### Error de certificado SSL
Es normal en desarrollo local. Aceptar el certificado autofirmado:
1. Click en "Avanzado"
2. "Continuar a localhost (inseguro)"

### Videos MP4 no se reproducen
- Verificar que el archivo esté en `/public/`
- Usar formato H.264/AAC para mejor compatibilidad
- Verificar la ruta: debe ser `/slides/nombre.mp4`

## Optimizaciones para Producción

### Build para producción
```bash
# Compilar para producción
npm run build

# Previsualizar build
npm run preview
```

### Servidor de producción
Para un servidor de producción real:
1. Usar certificado SSL válido
2. Configurar nginx/apache con headers de autoplay
3. Servir archivos estáticos desde CDN

### Configuración nginx ejemplo:
```nginx
location /slides/ {
    add_header Permissions-Policy "autoplay=(self), fullscreen=(self)";
    add_header Feature-Policy "autoplay *";
    try_files $uri $uri/ /slides/index.html;
}
```

## Mejoras Implementadas

✅ **Autoplay con sonido** para todos los formatos de video
✅ **Política de fallback** para navegadores restrictivos
✅ **Persistencia completa** de configuración
✅ **Controles manuales** para presentación PDF
✅ **Manejo de errores** mejorado
✅ **Estados de carga** visibles
✅ **TypeScript estricto** (sin @ts-nocheck)
✅ **Optimización de chunks** para mejor rendimiento

## Notas de Desarrollo

- El proyecto usa Vite + React + TypeScript
- PDF renderizado con react-pdf
- YouTube player con react-youtube
- TikTok mediante iframe embed
- Diseño glassmorphism con CSS variables