from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routes import incident, user, auth, ack, service, message

app = FastAPI(
    title="FireWatch API",
    description="Real-Time Incident Response Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Health"])
def root():
    return {
        "name": "FireWatch API",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs"
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy"}


app.include_router(incident.router)
app.include_router(service.router)
app.include_router(user.router)
app.include_router(auth.router)
app.include_router(ack.router)
app.include_router(message.router)
