# AstroHub - Docker Setup

Projekt je rozdelený na 3 nezávislé Docker kontajnery pre každý AI model.

## Architektúra

```
Frontend (React + Vite)
    ↓
    ├─→ Solar Service (5001) - Coronal Holes + Active Regions
    ├─→ Galaxy Service (5002) - Galaxy Detection
    └─→ Flare Service (5003) - Flare Anomaly Detection
```

## Požiadavky

- Docker Engine 20.10+
- Docker Compose 2.0+
- ~2-3 GB voľného miesta na disku (modely sú ťažké)

## Spustenie

### Všetky služby (docker-compose)

```bash
# Z hlavného adresára projektu
docker-compose up -d

# Kontrola statusu
docker-compose ps

# Logy
docker-compose logs -f
```

Služby budú dostupné na:

- Solar (CH/AR): `http://localhost:5001`
- Galaxy: `http://localhost:5002`
- Flare: `http://localhost:5003`

### Výstavba kontajnerov

```bash
# Solar service
docker build -f backend/Dockerfile.solar -t astrohub-solar backend/

# Galaxy service
docker build -f backend/Dockerfile.galaxy -t astrohub-galaxy backend/

# Flare service
docker build -f backend/Dockerfile.flare -t astrohub-flare backend/
```

### Spustenie jednotlivých kontajnerov

```bash
# Solar
docker run -p 5001:5001 -v $(pwd)/backend/models:/app/models:ro astrohub-solar

# Galaxy
docker run -p 5002:5002 -v $(pwd)/backend/models:/app/models:ro astrohub-galaxy

# Flare
docker run -p 5003:5003 astrohub-flare
```

## Frontend

```bash
cd Frontend
npm install
npm run dev
```

Frontend bude na `http://localhost:5173` a automaticky sa conectne na služby.

## Zastavenie

```bash
docker-compose down
```

## Troubleshooting

**Port 5001/5002/5003 je už obsadený:**

```bash
# Nájdi proces
lsof -i :5001

# Alebo zmeniť port v docker-compose.yml
```

**Kontajner sa restartuje:**

```bash
docker-compose logs -f solar-service
docker-compose logs -f galaxy-service
docker-compose logs -f flare-service
```

**Model súbory nie sú nájdené:**
Skontroluj, že adresár `backend/models/` obsahuje:

- `checkpoint_epoch_51.pth.tar` (Active Regions)
- `GAN_epoch39_IoU0.7187.pth` (Coronal Holes)
- `best.pt` (Galaxy YOLOv5)
