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

# Load environment variables
load_dotenv()
genai.configure(api_key=os.getenv("GENAI_API_KEY"))

model = genai.GenerativeModel(model_name="models/gemini-1.5-pro")
chat_sessions = {}
checkpointer = MemorySaver()

# ==== Load Menu ====
with open("menu.json", "r", encoding="utf-8") as f:
    data = json.load(f)
    menu_string = json.dumps(data)
print(menu_string)

# ==== Chat Node ====
def chat_new_node(state: dict) -> dict:
    prompt = state.get("input", "")
    session_id = state.get("session_id")
    print("📥 Chat Node - Session ID:", session_id)
    print("🧠 Prompt to Gemini:", prompt)

    if session_id not in chat_sessions:
        chat_sessions[session_id] = model.start_chat(history=[])
        print(f"🆕 New chat session started for session_id: {session_id}")
    else:
        print(f"🔄 Reusing chat session for session_id: {session_id}")

    chat = chat_sessions[session_id]

    if len(chat.history) == 0:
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
        full_prompt = f"{system_prompt}\n\nUser: {prompt}"
    else:
        full_prompt = prompt

    response = chat.send_message(full_prompt)
    answer = response.text.strip()
    print("📩 Gemini Raw Output:\n", answer)

    try:
        clean_answer = answer.replace("“", '"').replace("”", '"')
        clean_answer = re.sub(r"```(?:json)?", "", clean_answer).replace("```", "").strip()

        parsed = json.loads(clean_answer)
        parsed["session_id"] = session_id
        print("✅ Parsed JSON from Gemini:", parsed)
        return parsed
    except json.JSONDecodeError as e:
        print("❌ JSON decode failed:", e)
        print("⚠️ Trying fallback parse...")
        try:
            fixed_answer = clean_answer.replace(",\n", "\n").replace(",\r", "\r").replace(",\t", "\t")
            parsed = json.loads(fixed_answer)
            print("✅ Fallback Parsed JSON:", parsed)
            return parsed
        except Exception as ex:
            print("❌ Final fallback parsing failed:", ex)

    print("🚫 Returning fallback object")
    return {
        "response": answer,
        "need_routing": "no",
        "routing_node": "",
        "routing_payload": {}
    }

# ==== Confirm Order Node ====
def confirm_order_node(state: dict) -> dict:
    session_id = state.get("session_id")
    print("📦 Confirm Order Node - Session ID:", session_id)
    current_order = state.get("routing_payload", {})
    items = current_order.get("items", [])
    total_price = current_order.get("total_price", 0)

    # Build display-friendly names with qty and price
    item_names = []
    for item in items:
        name = item.get("item", "")
        qty = item.get("qty", 1)
        price = item.get("price", 0)
        item_names.append(f"{name} (x{qty}) - ₹{price}")

    order_payload = {
        "customer_name": "table 8",
        "items": items,
        "total_price": total_price,
        "session_id": session_id
    }

    print("📦 Sending order to order_service:")
    print(order_payload)

    try:
        res = requests.post("http://localhost:8001/orders", json=order_payload)
        print("📨 Response Status Code:", res.status_code)
        print("📨 Response Text:", res.text)

        if res.status_code == 200:
            data = res.json()
            order_id = data.get("id", "")
            return {
                "response": f"✅ Order placed!\n🧾 Order ID: {order_id}\n💰 Total: ₹{total_price}\n🍽 Items:\n- " + "\n- ".join(item_names),
                "need_routing": "no",
                "routing_node": "",
                "routing_payload": {}
            }
        else:
            return {
                "response": "❌ Failed to place order.",
                "need_routing": "no",
                "routing_node": "",
                "routing_payload": {}
            }
    except Exception as e:
        print("❌ Exception while posting to order_service:", e)
        return {
            "response": "❌ Could not connect to order service.",
            "need_routing": "no",
            "routing_node": "",
            "routing_payload": {}
        }

# ==== Router Condition ====
def route_logic(state: dict) -> str:
    if state.get("need_routing") == "yes":
        return state.get("routing_node", END)
    return END

# ==== Build Graph ====
builder = StateGraph(dict)
builder.add_node("chat", RunnableLambda(chat_new_node))
builder.add_node("confirm_order", RunnableLambda(confirm_order_node))
builder.set_entry_point("chat")
builder.add_conditional_edges(
    "chat",
    route_logic,
    {
        "confirm_order": "confirm_order",
        "order_tracking": END,
        "conclusion": END,
        END: END
    }
)
graph = builder.compile(checkpointer=checkpointer)

# ==== Function to Run ====
def run_graph(input_data: GraphInputDTO):
    thread_config = {"thread_id": input_data.session_id}
    state = {
        "session_id": input_data.session_id,
        "input": input_data.prompt,
        "thread_id": input_data.session_id
    }
    result = graph.invoke(state, thread_config)
    return {"reply": result.get("response", "No response")}
