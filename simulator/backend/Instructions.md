enter pg: sudo -u postgres psql
create db: CREATE DATABASE flowsim;
connect to db: psql -U postgres -d flowsim -W

to create the db run from backend this script
npm run reset-db

para correr con docker
docker-compose down
docker-compose up -d --build
docker-compose exec backend node resetDb.js
