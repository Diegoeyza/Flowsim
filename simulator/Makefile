.PHONY: backend frontend start

start:
	$(MAKE) setup-backend &
	$(MAKE) setup-frontend

setup:
	$(MAKE) backend &
	$(MAKE) frontend

backend:
	cd backend && npm start

frontend:
	cd frontend && npm run dev

setup-backend:
	cd backend && npm run reset-db && npm install

setup-frontend: 
	cd frontend && yarn install

