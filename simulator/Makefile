.PHONY: backend frontend start

start:
	$(MAKE) backend &
	$(MAKE) frontend

backend:
	cd backend && npm start

frontend:
	cd frontend && npm run dev

