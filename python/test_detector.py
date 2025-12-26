import os
from models.find import AgentDetector

# Set API key
os.environ["GITHUB_TOKEN"] = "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"

# Initialize detector
detector = AgentDetector()

# Test prompts
test_prompts = [
    "Build me a todo app with React",
    "Write a blog post about AI",
    "Create a dashboard for analytics",
    "Generate marketing copy for my product",
    "Develop a mobile app for fitness tracking",
    "Write an article about climate change"
]

print("Testing Agent Detector with GPT-4\n")
print("=" * 60)

for prompt in test_prompts:
    agent_type, reasoning = detector.detect_with_confidence(prompt)
    print(f"\nPrompt: {prompt}")
    print(f"Agent Type: {agent_type}")
    print(f"Reasoning: {reasoning}")
    print("-" * 60)
