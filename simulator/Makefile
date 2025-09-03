.PHONY: start-backend start-frontend start

start:
	$(MAKE) start-backend &
	$(MAKE) start-frontend

start-backend:
	cd backend && npm start

start-frontend:
	cd frontend && npm run dev

