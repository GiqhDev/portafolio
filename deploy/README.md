# Portafolio de GIQH · Entrega al VPS

La rama de trabajo es Dev. Los pull requests a main validan el HTML y la imagen y no publican. Al integrar en main, Actions sube la imagen probada a GHCR con el SHA del código y actualiza compose.yaml en la rama deploy. La ejecución manual solo publica desde main. La copia de GitHub Pages conserva sus URLs originales.

## Primera conexión

1. Verificá en GitHub el propietario del repositorio. La URL local histórica usa gqh22. En Actions, revisá verify, publish y deploy. El resumen de publish indica la imagen real. La rama deploy debe estar libre o contener el manifiesto con la marca de este proyecto. El trabajo deploy requiere permiso de escritura en esa rama.
2. En Portainer, registrá como fuente Git el repositorio real del portafolio. Usá el nombre portfolio-git y sondeo de 5 minutos. Si es privado, otorgá lectura de contenido. Verificá por separado el acceso del registro ghcr.io al paquete giqh-portfolio.
3. En local → Stacks → Add stack → Repository, elegí portfolio-cd, la fuente portfolio-git, refs/heads/deploy y compose.yaml. Usá acceso administrativo y la red existente giqh_proxy. No hacen falta variables ni puertos publicados en el host.
4. Dejá el contenedor anterior funcionando. Desde el VPS, probá la versión candidata por la red interna y compará el resultado con el SHA de main que generó la imagen.

```bash
sudo docker run --rm --network giqh_proxy --entrypoint wget nginx:alpine -qO- http://giqh-portfolio-cd:8080/version.txt
sudo docker run --rm --network giqh_proxy --entrypoint wget nginx:alpine -qO /dev/null http://giqh-portfolio-cd:8080/Resources/cv/CV_Gustavo_Quintana.pdf
```

5. En Nginx Proxy Manager editá únicamente el destino de giqhdev.dev. Cambiá giqh-portfolio-web a giqh-portfolio-cd, con HTTP y puerto 8080. Conservá el certificado, la validación de cliente de Cloudflare y las reglas actuales. Actualizá el monitor interno de Kuma. El monitor público conserva su URL.

```bash
curl -fsS https://giqhdev.dev/version.txt
curl -fsSI https://giqhdev.dev/Resources/cv/CV_Gustavo_Quintana.pdf
curl -I 'https://www.giqhdev.dev/sitemap.xml?prueba=1'
curl -fsS https://api.giqhdev.dev/health
```

6. Confirmá el SHA, el PDF, el 301 que mantiene ruta y consulta, y la salud de la API. Hacé una segunda entrega y comprobá el cambio de versión sin redespliegue manual. Si la versión pública difiere de la interna, revisá la caché de Cloudflare.

## Reversión

Mientras la instancia anterior siga disponible, volvé a giqh-portfolio-web en NPM y en el monitor interno. Para una revisión defectuosa posterior, revertí el commit en main y verificá la nueva entrega. El SHA de la rama deploy es distinto del que muestra version.txt. El contenedor de producción no incluye el repositorio ni archivos de pruebas.
