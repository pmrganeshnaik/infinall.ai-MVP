import os
from models.find import AgentDetector

os.environ["GITHUB_TOKEN"] = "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"

detector = AgentDetector()

print("Agent Detector - Interactive Test")
print("=" * 60)
print("Type your prompt (or 'quit' to exit)\n")

while True:
    prompt = input("Your prompt: ").strip()
    
    if prompt.lower() in ['quit', 'exit', 'q']:
        break
    
    if not prompt:
        continue
    
    try:
        agent_type, reasoning = detector.detect_with_confidence(prompt)
        print(f"\n[{agent_type.upper()}]")
        print(f"Reasoning: {reasoning}\n")
        print("-" * 60)
    except Exception as e:
        print(f"\nError: {e}\n")
