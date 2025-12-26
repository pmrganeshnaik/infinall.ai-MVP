import os
import sys
from typing import Literal
from openai import OpenAI

AgentType = Literal["coding", "content"]

class AgentDetector:
    """Detects whether user wants coding agent or content agent using GPT-5"""
    
    def __init__(self, api_key: str = None):
        token = api_key or os.getenv("GITHUB_TOKEN")
        self.client = OpenAI(
            base_url="https://models.github.ai/inference",
            api_key=token
        )
        self.model = "gpt-4o"
    
    def detect(self, prompt: str) -> AgentType:
        try:
            response = self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": "Respond with only 'coding' or 'content'. Classify if user wants to build/code (coding) or generate content (content)."},
                    {"role": "user", "content": prompt}
                ],
                model=self.model
            )
            result = response.choices[0].message.content.strip().lower()
            return "coding" if "coding" in result else "content"
        except Exception as e:
            print(f"Error: {e}", file=sys.stderr)
            return "content"
    
    def detect_with_confidence(self, prompt: str) -> tuple[AgentType, str]:
        try:
            response = self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": """Classify the user request:
- CODING: Building apps, websites, software, APIs, code, programming, development
- CONTENT: Creating images, videos, blogs, articles, social media posts, marketing content

Respond in format: 'TYPE: reasoning'. TYPE must be 'coding' or 'content'."""},
                    {"role": "user", "content": prompt}
                ],
                model=self.model,
                max_tokens=50  # Limit response length for speed
            )
            result = response.choices[0].message.content.strip()
            result_lower = result.lower()
            
            if result_lower.startswith("coding"):
                agent_type = "coding"
            elif result_lower.startswith("content"):
                agent_type = "content"
            else:
                agent_type = "coding" if "coding" in result_lower else "content"
            
            reasoning = result.split(":", 1)[1].strip() if ":" in result else result
            return agent_type, reasoning
        except Exception as e:
            print(f"Error: {e}", file=sys.stderr)
            # Quick fallback based on keywords
            prompt_lower = prompt.lower()
            coding_keywords = ['build', 'create', 'make', 'app', 'website', 'code', 'develop', 'programming']
            content_keywords = ['blog', 'article', 'image', 'video', 'content', 'design', 'marketing']
            
            if any(kw in prompt_lower for kw in coding_keywords):
                return "coding", "Keyword-based fallback"
            elif any(kw in prompt_lower for kw in content_keywords):
                return "content", "Keyword-based fallback"
            return "content", f"Error: {str(e)}"
