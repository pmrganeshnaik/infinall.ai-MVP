import os
from models.find import AgentDetector

os.environ["GITHUB_TOKEN"] = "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"

detector = AgentDetector()

test_cases = [
    "Build a weather app",
    "Write a product description",
    "Create an e-commerce website",
    "Generate social media captions"
]

for prompt in test_cases:
    agent_type, reasoning = detector.detect_with_confidence(prompt)
    print(f"Prompt: {prompt}")
    print(f"Result: [{agent_type.upper()}] - {reasoning}\n")
