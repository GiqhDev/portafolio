FROM nginx:alpine
COPY build-portfolio/ /srv/portfolio/
COPY deploy/site.conf /etc/nginx/conf.d/default.conf
RUN nginx -t
