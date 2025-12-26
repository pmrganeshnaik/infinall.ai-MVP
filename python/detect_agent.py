import sys
import json
import os
from models.find import AgentDetector

if __name__ == "__main__":
    try:
        if len(sys.argv) < 2:
            print(json.dumps({"error": "No prompt provided"}))
            sys.exit(1)
        
        prompt = sys.argv[1]
        
        # Load from environment - will use GITHUB_MODELS_API_KEY from .env
        os.environ["GITHUB_TOKEN"] = os.getenv("GITHUB_MODELS_API_KEY", os.getenv("GITHUB_TOKEN", ""))
        
        detector = AgentDetector()
        agent_type, reasoning = detector.detect_with_confidence(prompt)
        
        result = {
            "agentType": agent_type,
            "reasoning": reasoning
        }
        
        print(json.dumps(result), flush=True)
    except Exception as e:
        print(json.dumps({"error": str(e), "agentType": "content", "reasoning": "Error occurred"}), flush=True)
        sys.exit(0)
