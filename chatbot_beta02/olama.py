import requests

import os
from dotenv import load_dotenv
import requests
import base64
import json
import re
from langgraph.graph import StateGraph, END
from langchain_core.runnables import RunnableLambda
import GraphInputDTO
from langgraph.checkpoint.memory import MemorySaver
import google.generativeai as genai


with open("menu.json", "r", encoding="utf-8") as f:
    data = json.load(f)
    menu_string = json.dumps(data)


system_prompt = (
            "Assume that you are a polite waiter in a hotel. Answer customer queries based only on the given menu. "
            "If something is not in the menu, say 'Sorry, we do not have that option.'\n\n"
            f"Here is the menu:\n{menu_string}\n\n"
            "{\n"
            "  \"response\": \"What to say\",\n"
            "  \"need_routing\": \"yes/no\",\n"
            "  \"routing_node\": \"name_of_node\",\n"
            "  \"routing_payload\": { ... }\n"
            "}\n\n"
            "Rules:\n"
            "- Only suggest items from the menu.\n"
            "- Whenever you suggest any item or something then you must show the **price** of the items too.\n"
            "- Only when you print any item name or price you must print it in **bold** strictly.\n"
            "- Only when you suggest some items then different items should be on **different lines**.\n"
            "- If an item is not in the menu, say: 'Sorry, we do not have that option.'\n"
            "- If user gives an order, politely group items with quantity, show total price, ask 'Can I confirm your order?', and respond with **need_routing: no**.\n"
            "- If user confirms (e.g. 'Yes', 'Confirm'), then respond with:\n"
            "  - need_routing: yes\n"
            "  - routing_node: confirm_order\n"
            "  - session_id: <session_id>\n"
            "  - routing_payload must include the confirmed order in this format:\n"
            "    {\n"
            "      \"items\": [\n"
            "        { \"item\": \"**COFFEE**\", \"qty\": 2, \"price\": 90 },\n"
            "        { \"item\": \"**TEA**\", \"qty\": 1, \"price\": 29 }\n"
            "      ],\n"
            "      \"total_price\": 119\n"
            "    }\n"
            "- Do not repeat same item in multiple lines. Combine quantity if ordered more than once.\n"
            "- If user asks for order status, route to **order_tracking**.\n"
            "- If user says bye or ends, route to **conclusion**.\n"
            "- Never reply outside the JSON format."
        )

import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "gemma3"

# Holds full conversation context
conversation_history = []

def chat_with_ollama(user_input: str):
    # Append user input to history
    conversation_history.append({"role": "user", "content": user_input})

    # Build combined prompt
    full_prompt = ""
    for turn in conversation_history:
        role = turn["role"]
        content = turn["content"]
        full_prompt += f"{role.upper()}: {content}\n"

    # Add assistant's turn (Gemma should reply to this)
    full_prompt += "ASSISTANT:"

    # API request
    response = requests.post(OLLAMA_URL, json={
        "model": MODEL_NAME,
        "prompt": full_prompt,
        "system": system_prompt,
        "stream": False
    })

    if response.status_code == 200:
        reply = response.json()["response"].strip()
        # Append assistant response to history
        conversation_history.append({"role": "assistant", "content": reply})
        return reply
    else:
        return f"Error: {response.text}"

# 🧪 Test it like a session
while True:
    user_message = input("You: ")
    if user_message.lower() in ["exit", "quit"]:
        break
    reply = chat_with_ollama(user_message)
    print("Gemma 3:", reply)
