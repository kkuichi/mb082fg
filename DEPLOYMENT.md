# AstroHub - Production Deployment Guide

Tento návod obsahuje kroky na nasadenie celej aplikácie (frontend + 3 backend služby) na Ubuntu VM v TUKE cloud.

## Prerekvizity

- ✅ Ubuntu 24.04 Server VM (8 CPU, 16 GB RAM, 250 GB disk)
- ✅ Prístup cez SSH
- ✅ Git repo s projektom
- ✅ Docker a Docker Compose nainštalované

## Inštalácia Docker a Docker Compose

```bash
# Aktualizovať systém
sudo apt update && sudo apt upgrade -y

# Nainštalovať Docker
sudo apt install -y docker.io

# Pridať aktuálneho používateľa do docker skupiny
sudo usermod -aG docker $USER

# Odhlásiť sa a prihlásiť opäť (alebo spustiť: newgrp docker)

# Overiť inštaláciu
docker --version
docker run hello-world
```

## Klonovaní a príprava projektu

```bash
# Klonovať projekt
git clone [tvoj-repo-url]
cd "BC - astrohub"

# Overiť, že všetky potrebné súbory existujú
ls -la docker-compose.production.yml
ls -la nginx.conf
ls -la Frontend/Dockerfile
ls -la backend/Dockerfile.*
ls -la backend/models/
```

## Spustenie aplikácie

```bash
# Spustiť všetky kontajnery (frontend + 3 backend služby)
docker-compose -f docker-compose.production.yml up -d

# Overiť, že všetky kontajnery bežia
docker ps

# Skontrolovať logy
docker-compose -f docker-compose.production.yml logs -f
```

Očakávané kontajnery:

- `astrohub-frontend` (Nginx port 80/443)
- `astrohub-solar` (Flask port 5001)
- `astrohub-galaxy` (Flask port 5002)
- `astrohub-flare` (Flask port 5003)

## Konfigurácia firewallu (ak je potrebná)

```bash
# Otvoriť porty v UFW (ak je aktívny)
sudo ufw allow 80/tcp      # HTTP
sudo ufw allow 443/tcp     # HTTPS
sudo ufw allow 5001/tcp    # Solar backend (ak chceš externý prístup)
sudo ufw allow 5002/tcp    # Galaxy backend
sudo ufw allow 5003/tcp    # Flare backend

# Ak UFW nie je aktívny, skontrolovať iptables alebo security group v cloud portáli
```

## Prístup na aplikáciu

- **Frontend**: `http://[VM-IP]` alebo `http://[vm-hostname]`
- **Zdravotné kontroly**:
  - Frontend: `http://[VM-IP]/health`
  - Solar API: `http://[VM-IP]:5001/health`
  - Galaxy API: `http://[VM-IP]:5002/health`
  - Flare API: `http://[VM-IP]:5003/health`

## Monitoring a Troubleshooting

```bash
# Zobraziť logy konkrétneho kontajnera
docker logs astrohub-frontend
docker logs astrohub-solar
docker logs astrohub-galaxy
docker logs astrohub-flare

# Živé logy
docker-compose -f docker-compose.production.yml logs -f [service-name]

# Zastaviť všetky kontajnery
docker-compose -f docker-compose.production.yml down

# Reštartovať všetko
docker-compose -f docker-compose.production.yml restart

# Vymazať volumes (OSTRAŽITOST: stratia sa dáta)
docker-compose -f docker-compose.production.yml down -v
```

## SSL/HTTPS (voliteľne)

Ak máš SSL certifikát:

1. Umiestnite certifikát a kľúč do `./ssl/`:

   ```bash
   mkdir -p ssl
   cp /path/to/cert.pem ssl/cert.pem
   cp /path/to/key.pem ssl/key.pem
   ```

2. Odkomentujte SSL sekciu v `nginx.conf`:

   ```nginx
   ssl_certificate /etc/nginx/ssl/cert.pem;
   ssl_certificate_key /etc/nginx/ssl/key.pem;
   ```

3. Reštartujte frontend:
   ```bash
   docker-compose -f docker-compose.production.yml restart frontend
   ```

Alternatívne: Použite Let's Encrypt s reverse proxy (certbot).

## Vývoj lokalnej verzie

Pre lokálny vývoj (bez Dockeru):

```bash
# Backend - v separátnom termináli na každú službu
cd backend
python -m venv venv
source venv/bin/activate  # alebo: venv\Scripts\activate (Windows)
pip install -r requirements.txt
python app.py  # port 5001

# Frontend - v novom termináli
cd Frontend
npm install
npm run dev  # port 8080
```

Lokálny frontend automaticky routuje API requesty na `http://localhost:5001`, `5002`, `5003`.

## Produkčné best practices

- ✅ Kontajnery majú `restart: unless-stopped` (automatický reštart po páde)
- ✅ Modely sa mountujú ako read-only (`ro`)
- ✅ Nginx proxy komprimuje odpovede (gzip)
- ✅ Frontend má caching pre statické súbory (1 rok)
- ✅ HTML sa nikdy necachuje (vždy fresh)
- ✅ API má timeout 300s pre ML modely

## Úpravy a Deployment

Ak chceš upraviť kód a redeployovať:

```bash
# Git pull novej verzie
git pull origin main

# Rebuindovať kontajnery (zmeny v Dockerfile alebo code)
docker-compose -f docker-compose.production.yml build

# Reštartovať
docker-compose -f docker-compose.production.yml up -d

# Alebo všetko naraz
docker-compose -f docker-compose.production.yml up -d --build
```

## Performance tuning

Ak máš problémy s výkonom:

1. **Zvýšiť worker threads v Nginx**: Uprav `worker_processes auto;` v `nginx.conf`
2. **Zvýšiť worker connections**: Uprav `worker_connections` v `nginx.conf`
3. **Zvýšiť FLASK_ENV**: Ak debug=True, zmení na production mode (backend/app.py)
4. **Pridať viac RAM/CPU VM**: Požiadaj IT o upgrade v cloud portáli

---

**Kontakt:** Ak máš problémy, skontaktuj [tvoj-kontakt@tuke.sk]
