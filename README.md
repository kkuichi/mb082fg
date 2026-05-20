**Prehľad projektu**

- **Názov:** AstroHub portál
- **Účel:** Webové rozhranie pre segmentáciu slnečných snímok (koronálne diery / aktívne oblasti), detekciu galaxií a detekciu erupcií.

**Požiadavky**

- **Docker:** Odporúčané Docker Engine >= 20.10 a Docker Compose (plugin) alebo `docker-compose` CLI.
- **Node.js:** Odporúčané Node 18.x alebo novšie (na vývoj a build frontendu). `npm` je súčasťou Node; `yarn`/`bun` sú voliteľné.
- **Python:** Odporúčané Python 3.10–3.11 na lokálne spúšťanie backend služieb.
- **GPU (voliteľné):** CUDA-kompatibilná GPU pre zrýchlenie PyTorch inference.

**Štruktúra repozitára**

- **Frontend:** [Frontend/package.json](Frontend/package.json)
- **Backend (Flask služby):** [backend/app.py](backend/app.py), [backend/flare_service.py](backend/flare_service.py), [backend/galaxy_service.py](backend/galaxy_service.py)
- **Docker compose (produkcia):** [docker-compose.production.yml](docker-compose.production.yml)

**Závislosti Python (backend)**

- Pozrite si súbory s požiadavkami v `backend/`:
  - [backend/requirements.txt](backend/requirements.txt)
  - [backend/requirements-solar.txt](backend/requirements-solar.txt)
  - [backend/requirements-galaxy.txt](backend/requirements-galaxy.txt)
  - [backend/requirements-flare.txt](backend/requirements-flare.txt)

**Rýchly štart — spustenie cez Docker Compose (odporúčané)**

- Vytvorte a spustite všetky služby (frontend + 3 backendy):

```bash
# V koreňovom priečinku projektu (kde je docker-compose.production.yml)
docker compose -f docker-compose.production.yml up --build
```

- Po spustení sú dostupné služby na týchto adresách:
  - Frontend: http://localhost/ (port 80)
  - Solar service: http://localhost:5001/
  - Galaxy service: http://localhost:5002/
  - Flare service: http://localhost:5003/

**Lokálny vývoj (len frontend)**

- Inštalácia závislostí a spustenie Vite dev servera:

```bash
cd Frontend
npm install
npm run dev
```

- Vytvorenie produkčného buildu frontendu:

```bash
npm run build
npm run preview   # lokálne servuje vybudovaný obsah
```

**Spustenie backend služieb lokálne (Python)**

- Vytvorte virtuálne prostredie a nainštalujte závislosti pre konkrétnu službu. Príklad pre solar servis:

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate    # Windows
# alebo: source .venv/bin/activate   # macOS / Linux
pip install -r requirements-solar.txt
python app.py
```

- Pre galaxy alebo flare službu nainštalujte príslušný súbor s požiadavkami a spustite `galaxy_service.py` alebo `flare_service.py`, napr.:

```bash
pip install -r requirements-galaxy.txt
python galaxy_service.py

pip install -r requirements-flare.txt
python flare_service.py
```

**Poznámka k flare datasetu**

- Flare služba očakáva CSV súbor na ceste `/app/test_data/flare/hour_stat.csv` v rámci kontajnera. V produkčnom compose je zložka `./Frontend/public/test_data` pripojená do `/app/test_data` (pozrite [docker-compose.production.yml](docker-compose.production.yml)). Môžete to zmeniť nastavením premennej prostredia `FLARE_DATA_PATH`.

**Prostredie a porty**

- Predvolené porty v produkčnom compose:
  - `80` → frontend
  - `5001` → solar
  - `5002` → galaxy
  - `5003` → flare

**Prehľad užitočných príkazov**

- Build a spustenie všetkých služieb (produkcia):

```bash
docker compose -f docker-compose.production.yml up --build -d
```

- Zastavenie a odstránenie kontajnerov:

```bash
docker compose -f docker-compose.production.yml down
```
