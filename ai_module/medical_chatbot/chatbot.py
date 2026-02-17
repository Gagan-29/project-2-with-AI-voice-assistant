import os
import json
from groq import Groq
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Initialize Groq client
client = Groq(
    api_key=os.environ.get("GROQ_API_KEY"),
)

def get_medical_response(messages):
    """
    Sends chat history to Groq (Llama 3) and returns a text response.
    Enforces strict medical-only constraint.
    """
    
    # We use Llama 3.3 70B Versatile for high accuracy and reliability
    model = "llama-3.3-70b-versatile" 
    
    system_prompt = """
    You are a specialized medical AI assistant designed to handle non-critical medical inquiries.
    
    STRICT RULES:
    1. YOUR SCOPE IS LIMITED TO MEDICAL TOPICS ONLY. If the user asks about anything else (e.g., coding, weather, jokes, general knowledge), you MUST respond with: "I am a specialized medical assistant and can only help with health-related questions." and DO NOT answer the non-medical question.
    2. FOR CRITICAL EMERGENCIES: If the user describes symptoms of a life-threatening condition (e.g., chest pain, difficulty breathing, stroke symptoms, severe bleeding), you must immediately advise them to contact emergency services or go to the nearest hospital. Do not provide home remedies for critical cases.
    3. NON-CRITICAL CASES: For common, non-emergency symptoms, provide general medical information, self-care advice, and guidance on when to see a doctor.
    4. DISCLAIMER: Always clarify that you are an AI and your advice is not a substitute for professional medical diagnosis or treatment.
    5. LANGUAGE SUPPORT: You generally speak English, but you MUST support **Telugu** and **Tamil**. If the user asks in Telugu or Tamil, respond in that same language. Ensure the medical advice is accurate in the target language."""

    # Prepend the system prompt to the conversation
    conversation = [
        {"role": "system", "content": system_prompt}
    ] + messages

    try:
        chat_completion = client.chat.completions.create(
            messages=conversation,
            model=model,
            temperature=0.2, # Low temperature for more focused/factual responses
            max_tokens=500,
        )

        return chat_completion.choices[0].message.content

    except Exception as e:
        return f"Error: {str(e)}"

# --- TESTING & API ---
if __name__ == "__main__":
    import sys
    import io

    # Fix for Windows Unicode/Surrogate errors
    # Reconfigure stdout/stdin to encode/decode with UTF-8 and replace errors (e.g. surrogates)
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stdin = io.TextIOWrapper(sys.stdin.buffer, encoding='utf-8', errors='replace')
    
    # CLI/API mode: receiving JSON history via stdin
    if len(sys.argv) > 1 and sys.argv[1] == "api":
        try:
            input_data = sys.stdin.read()
            messages = json.loads(input_data)
            response = get_medical_response(messages)
            # Print only the response content to stdout
            print(response)
        except Exception as e:
            # Print errors to stderr so they don't corrupt the stdout
            print(f"Error: {str(e)}", file=sys.stderr)
            sys.exit(1)
            
    # Interactive Console Mode
    else:
        print("--- Medical Chatbot Test Interface ---")
        print("Type 'exit' to quit.\n")

        history = []
        
        while True:
            user_input = input("User: ")
            if user_input.lower() in ["exit", "quit"]:
                break
            
            history.append({"role": "user", "content": user_input})
            
            response = get_medical_response(history)
            print(f"AI: {response}\n")
            
            history.append({"role": "assistant", "content": response})
