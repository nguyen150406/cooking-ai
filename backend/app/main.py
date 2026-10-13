from fastapi import FastAPI

from app.users.router import router as users_router

app = FastAPI(title="Cooking AI")
app.include_router(users_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
