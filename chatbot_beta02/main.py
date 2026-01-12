from fastapi import FastAPI
from pydantic import BaseModel
from GraphInputDTO import GraphInputDTO
from graph_logic_new import run_graph
from SessionStore import session_store
from SessionStore import get_or_create_session
import uuid
import sys
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # React port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class InputPrompt(BaseModel):
    prompt: str
    
@app.post("/start")
async def generate(input_data:  GraphInputDTO):
    print("input_data is", input_data)
    try:
        result = run_graph(input_data)
        print("result is", result)
        return {"response": result}
    except Exception as e:
        return {"error": str(e)}

@app.post("/chat")
async def generate(input_data: GraphInputDTO):
    result = run_graph(input_data)
    return {"response": result}

    
@app.get("/session")
async def session():
      response = get_or_create_session( str(uuid.uuid4()))
      return {"session": response}


