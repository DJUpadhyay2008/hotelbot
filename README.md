# Hotel Waiter Chatbot

A Python conversational assistant project for a hotel/restaurant ordering workflow. The project explores a conversational interface that can help guests browse menu information, communicate an order, and pass order details into a service workflow.

## Technology

The repository includes a Python dependency lock list in `requirements.txt`, including FastAPI, LangGraph, Google Generative AI libraries, speech recognition, and text-to-speech packages.

## Setup

Use a Python version compatible with the pinned dependencies. Create an isolated environment:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

The repository contains multiple chatbot experiment directories. Inspect the selected experiment's entry point and configuration before launching it; the correct run command may differ between versions.

## Configuration

Set required model-provider credentials and optional speech-service settings through environment variables or a local `.env` file. Keep that file out of version control. Never publish API keys, service credentials, or private customer/order data.

## Development

- Keep each experiment's dependencies and run instructions explicit.
- Separate menu/order business logic from conversational prompting.
- Validate and confirm order details before treating a generated response as a submitted order.
- Add tests for order state transitions and error handling before production use.

This README describes the repository's visible dependency and experiment structure; it does not claim that every workflow is complete or deployed.
