from fastapi import FastAPI

app = FastAPI(title="Cooking AI")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
