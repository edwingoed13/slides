# 🚀 Guía de Despliegue en Vercel

## Requisitos Previos
- Cuenta en [Vercel](https://vercel.com) (gratis)
- Git instalado
- Cuenta de GitHub/GitLab/Bitbucket (opcional pero recomendado)

## Opción 1: Despliegue con GitHub (Recomendado)

### 1. Subir código a GitHub
```bash
# Inicializar repositorio si no existe
git init

# Agregar archivos
git add .

# Commit inicial
git commit -m "Initial commit - Slides presentation system"

# Crear repositorio en GitHub y conectar
git remote add origin https://github.com/TU_USUARIO/slides.git
git branch -M main
git push -u origin main
```

### 2. Importar en Vercel
1. Ir a [vercel.com](https://vercel.com)
2. Click en "New Project"
3. Importar desde GitHub
4. Seleccionar el repositorio "slides"
5. Configuración:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

### 3. Variables de Entorno (Opcional)
En la configuración del proyecto en Vercel, agregar:
- `VITE_BASE_PATH` = `/` (dejar vacío o /)

### 4. Deploy
Click en "Deploy" y esperar ~2 minutos

## Opción 2: Despliegue con Vercel CLI

### 1. Instalar Vercel CLI
```bash
npm i -g vercel
```

### 2. Build local
```bash
# En la carpeta del proyecto
cd d:\slides\slides

# Compilar para producción
npm run build
```

### 3. Deploy
```bash
# Login en Vercel (primera vez)
vercel login

# Deploy
vercel --prod

# Seguir los prompts:
# - Set up and deploy? Y
# - Which scope? (tu cuenta)
# - Link to existing project? N
# - Project name? slides (o el que prefieras)
# - Directory? ./dist
# - Override settings? N
```

## 📁 Archivos Importantes para Vercel

### `vercel.json` (ya configurado)
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Permissions-Policy",
          "value": "autoplay=(self), fullscreen=(self)"
        },
        {
          "key": "Feature-Policy",
          "value": "autoplay *"
        }
      ]
    }
  ]
}
```

## 🌐 URL Final
Tu aplicación estará disponible en:
- **URL Automática**: `https://slides-[random].vercel.app`
- **URL Personalizada**: Puedes configurar tu dominio propio en Settings

## ⚠️ Consideraciones Importantes

### Videos MP4 Locales
Los videos MP4 en `/public/` se subirán a Vercel. Ten en cuenta:
- **Límite de tamaño**: Vercel tiene límite de 100MB por archivo
- **Alternativa**: Usar CDN externo (Cloudinary, AWS S3) para videos grandes
- **Actual**: Tienes ~44MB en videos, debería funcionar bien

### Autoplay en Producción
En Vercel con HTTPS válido, el autoplay funcionará mejor:
- Chrome/Edge: Permitirá autoplay después del primer click
- Firefox: Similar comportamiento
- Safari: Puede requerir configuración adicional

### Optimizaciones Recomendadas

#### 1. Comprimir Videos
```bash
# Con ffmpeg (opcional)
ffmpeg -i input.mp4 -vcodec h264 -acodec aac -crf 28 output.mp4
```

#### 2. Usar CDN para Videos
En lugar de videos locales, considera:
- YouTube/Vimeo para videos públicos
- Cloudinary/Bunny CDN para videos privados

#### 3. Variables de Entorno en Vercel
Configurar en Settings → Environment Variables:
```
VITE_BASE_PATH=/
```

## 🔧 Comandos Útiles

```bash
# Ver logs de despliegue
vercel logs

# Ver dominios configurados
vercel domains

# Redeploy
vercel --prod

# Desarrollo local simulando Vercel
vercel dev
```

## 🎯 Checklist de Despliegue

- [ ] Código subido a GitHub
- [ ] Proyecto importado en Vercel
- [ ] Build exitoso sin errores
- [ ] Videos MP4 < 100MB cada uno
- [ ] PDF diapos.pdf en /public/
- [ ] Headers de autoplay configurados
- [ ] HTTPS funcionando correctamente
- [ ] Probar en navegador móvil
- [ ] Verificar autoplay con sonido

## 📱 URLs para Compartir

Una vez desplegado, tendrás:
- **Producción**: `https://tu-proyecto.vercel.app`
- **Preview**: URLs únicas para cada commit
- **Dominio Custom**: Configurable en Settings

## 🆘 Solución de Problemas

### Build falla
```bash
# Verificar localmente
npm run build
# Si funciona local pero falla en Vercel, revisar Node version
```

### Videos no cargan
- Verificar tamaño < 100MB
- Verificar rutas relativas correctas
- Considerar usar URLs externas

### Autoplay no funciona
- Es normal en primera visita
- Agregar dominio a excepciones del navegador
- Usar botón "Click para reproducir" como fallback

## 🎉 ¡Listo!
Tu proyecto estará disponible con HTTPS válido, sin advertencias de seguridad y con mejor soporte para autoplay.