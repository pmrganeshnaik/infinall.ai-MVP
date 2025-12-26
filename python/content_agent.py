# backend/main.py (FINAL CODE - Image Variation and Quality Optimized + Thumbnail & Folder Fixes)
from starlette.middleware.sessions import SessionMiddleware
from starlette.responses import RedirectResponse
import secrets
from fastapi import FastAPI, HTTPException,Request
from pydantic import BaseModel, Field, PositiveInt
from typing import Literal, Optional, List
import os
import json
import time 
import requests
import random
from datetime import datetime
import re
# --- API CLIENTS ---
from groq import Groq
from google import genai
from tavily import TavilyClient
from google.genai import types 
# from .video_generator import create_video_from_text
 
# from .wordpress_publish import (
#     get_authorization_url,
#     handle_oauth_callback,
#     disconnect_wordpress,
#     publish_blog_to_wordpress,
#     publish_images_to_wordpress,
#     is_wordpress_connected,
#     get_session_data
# )

# Add this with your other imports
# from .youtube_publish import (
#     get_youtube_authorization_url,
#     handle_youtube_oauth_callback,
#     disconnect_youtube,
#     publish_video_to_youtube,
#     is_youtube_connected,
#     get_youtube_session_data,
#     verify_youtube_channel,
#     sanitize_youtube_title
# )

# Add this SECRET_KEY configuration near your other config
SECRET_KEY = os.environ.get("SECRET_KEY", "your-fixed-secret-key-for-production-change-this-xyz789")

# --- 1. Pydantic Schemas for Input and Output ---

class ContentRequest(BaseModel):
    topic_idea: str = Field(..., max_length=500, description="The main subject or idea for the content.")
    user_tier: Literal['free', 'premium'] = Field(default='free')
    
    # ⭐ ALL FIELDS NOW OPTIONAL - Will be filled by AI
    primary_format: Optional[Literal['Blog Post', 'Image', 'Video', 'Campaign']] = Field(default=None)
    item_count: Optional[PositiveInt] = Field(default=None)
    word_count: Optional[PositiveInt] = Field(default=None)
    video_duration_seconds: Optional[PositiveInt] = Field(default=None)
    target_audience: Optional[str] = Field(default=None)
    business_goal: Optional[Literal['Awareness', 'Lead Generation', 'Conversion', 'Engagement']] = Field(default=None)
    brand_tone: Optional[Literal['Expert & Formal', 'Friendly & Witty', 'Casual & Rebellious']] = Field(default=None)
    brand_color_hex: Optional[str] = Field(default="#007bff")
    enable_subtitles: bool = Field(default=True)
    subtitle_style: Literal['netflix', 'youtube', 'minimal'] = Field(default='netflix')

class ResearchData(BaseModel):
    target_keywords: List[str] = Field(..., description="3-5 inferred high-value keywords.")
    top_competitor_urls: List[str] = Field(..., description="The top 5 URLs found by the search engine.")
    content_gap_analysis: str = Field(..., description="The unique angle/topic the competition missed.")


class CreativeBlueprint(BaseModel):
    blog_text_prompt: str = Field(..., description="The single, complete prompt for the Blog/Text generation agent.")
    image_prompt: str = Field(..., description="The single, complete prompt for the Image generation agent.")
    video_prompt: str = Field(..., description="The single, complete prompt for the Video generation agent.")
    
# Create necessary folder structure
os.makedirs("generated_content/images", exist_ok=True)
os.makedirs("generated_content/videos", exist_ok=True)
os.makedirs("generated_content/blogs", exist_ok=True)

# --- 2. API CLIENT INITIALIZATION ---
# Load environment variables from .env file
from dotenv import load_dotenv
load_dotenv()

try:
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")
    HF_TOKEN = os.getenv("HF_TOKEN")

    if not all([GROQ_API_KEY, GEMINI_API_KEY, TAVILY_API_KEY, HF_TOKEN]):
        print("One or more API keys (GROQ_API_KEY, GEMINI_API_KEY, TAVILY_API_KEY, HF_TOKEN) are missing from environment variables.")
        groq_client, gemini_client, tavily_client = None, None, None
    else:
        groq_client = Groq(api_key=GROQ_API_KEY)
        gemini_client = genai.Client(api_key=GEMINI_API_KEY)
        tavily_client = TavilyClient(api_key=TAVILY_API_KEY)

except Exception as e:
    print(f"FATAL ERROR: API clients failed to initialize unexpectedly. {e}")
    groq_client, gemini_client, tavily_client = None, None, None

# ============================================================================
# STEP 2: ADD THIS NEW FUNCTION (Add after calculate_word_count_for_duration)
# ============================================================================

def determine_content_strategy(topic: str) -> dict:
    """
    Uses AI to analyze the topic and decide the best content strategy.
    Returns a dict with format, audience, goal, tone, counts, titles, etc.
    """
    if not gemini_client:
        raise HTTPException(status_code=500, detail="Gemini client not initialized.")
    
    print(f"\n🤖 AI analyzing topic: {topic}")
    
    strategy_prompt = f"""
You are an elite content strategist with 15+ years of experience in digital marketing, SEO, and audience psychology. Your task is to analyze the given topic and create a comprehensive content strategy that maximizes engagement, reach, and conversion.

TOPIC TO ANALYZE: "{topic}"

YOUR MISSION:
Analyze this topic deeply and return a strategic content plan as a JSON object. Consider:
- User intent and emotional triggers
- SEO and discoverability 
- Platform-specific best practices
- Target demographic behaviors
- Brand positioning opportunities

RETURN THIS EXACT JSON STRUCTURE:
{{
    "primary_format": "Blog Post" | "Image" | "Video" | "Campaign",
    "target_audience": "Detailed audience persona (age, interests, pain points)",
    "business_goal": "Awareness" | "Lead Generation" | "Conversion" | "Engagement",
    "brand_tone": "Expert & Formal" | "Friendly & Witty" | "Casual & Rebellious",
    "brand_color_hex": "#hexcode",
    "word_count": 300-1500,
    "item_count": 1-5,
    "video_duration_seconds": 15 | 30 | 45 | 60,
    "content_title": "Compelling 8-12 word title optimized for clicks and SEO",
    "wordpress_title": "Professional blog post title (max 60 chars)",
    "youtube_title": "YouTube-optimized title with keywords (max 70 chars)",
    "meta_description": "SEO meta description (150-160 chars)",
    "tavily_search_query": "Concise 3-8 keyword search query (MAX 350 chars)"
}}

DECISION FRAMEWORK:

**FORMAT SELECTION:**
1. "Blog Post" → When:
   - Topic is informational, educational, or how-to
   - User asks for article, guide, tutorial, or explanation
   - Default word count: 500 words
   - Range: 300-1500 words based on topic complexity
   
2. "Image" → When:
   - Topic is visual products, comparisons, infographics
   - User asks for graphics, designs, visuals
   - Default: 3 images
   - Range: 1-5 images
   
3. "Video" → When:
   - Topic needs demonstration, storytelling, or emotional impact
   - User asks for video, ad, commercial, promo
   - Default: 30 seconds
   - Options: 15s (social), 30s (standard), 45s (detailed), 60s (storytelling)
   
4. "Campaign" → When:
   - Topic is product launch, marketing campaign, or multi-channel strategy
   - User mentions "comprehensive", "full campaign", or multiple content types
   - Includes: Blog (500 words) + Images (3) + Video (30s)

**TITLE OPTIMIZATION:**
- content_title: Catchy, benefit-driven, uses power words (Amazing, Ultimate, Secret, Proven)
- wordpress_title: Professional, keyword-rich, under 60 chars
- youtube_title: Front-load keywords, create curiosity, under 70 chars
- meta_description: Include primary keyword, clear value prop, call-to-action

**AUDIENCE PROFILING:**
- If topic mentions specific demographic → Use that
- If product-focused → Identify ideal buyer persona
- If educational → Target learners/professionals in that field
- Default: Analyze topic and infer most likely audience

**TONE SELECTION:**
- "Expert & Formal" → B2B, technical topics, professional services, finance, legal
- "Friendly & Witty" → B2C, lifestyle, consumer products, entertainment, food
- "Casual & Rebellious" → Youth brands, disruptive products, bold positioning

**COLOR PSYCHOLOGY:**
- Blue (#007bff) → Trust, tech, corporate, healthcare
- Green (#28a745) → Environment, health, growth, finance
- Red (#dc3545) → Energy, urgency, food, passion
- Purple (#6f42c1) → Luxury, creativity, beauty
- Orange (#fd7e14) → Fun, adventure, youth, energy
- Black (#212529) → Premium, luxury, sophistication

**CONTENT LENGTH LOGIC:**
- Blog: 
  * Quick tips: 300-500 words
  * Standard: 500-800 words
  * In-depth guide: 1000-1500 words
- Video:
  * Social teaser: 15s
  * Ad/Promo: 30s
  * Explainer: 45s
  * Story/Tutorial: 60s
- Images:
  * Single hero: 1 image
  * Before/After or comparison: 2 images
  * Product showcase: 3 images
  * Gallery/Variations: 4-5 images

  **TAVILY SEARCH QUERY RULES:**
- Extract ONLY the core 3-8 keywords from the topic
- Focus on searchable terms (nouns, product names, industry terms)
- Remove fluff like "A full ecosystem" → just "AI learning platform"
- Must be under 350 characters
- Format: "keyword1 keyword2 keyword3 trends competitors"
- Example topic: "A full AI ecosystem for personalized learning"
  ✅ Good query: "AI learning platform personalized education trends"
  ❌ Bad query: "A full AI ecosystem that converts any content into..."


CRITICAL RULES:
1. If user explicitly mentions format (blog, video, image) → SELECT THAT FORMAT
2. If user mentions duration (15s, 1 minute) → USE THAT DURATION
3. If user mentions word count → USE THAT COUNT
4. If user mentions multiple formats → SELECT "Campaign"
5. If unclear → Default to "Campaign" (comprehensive coverage)
6. ALL titles must be compelling and click-worthy
7. YouTube title MUST be under 70 characters (hard limit)
8. WordPress title should be under 60 characters for SEO
9. Meta description MUST be 150-160 characters

EXAMPLES OF GOOD TITLES:

Topic: "Organic milk delivery"
✅ content_title: "Premium Organic Milk Delivered Fresh to Your Door Daily"
✅ wordpress_title: "Organic Milk Delivery Service - Farm Fresh Daily"
✅ youtube_title: "Fresh Organic Milk Delivered Daily | Premium Dairy Service"

Topic: "AI video generator"
✅ content_title: "Revolutionary AI Video Generator Creates Stunning Content in Seconds"
✅ wordpress_title: "Best AI Video Generator 2024 - Create Videos Instantly"
✅ youtube_title: "AI Video Generator Review | Create Amazing Videos Fast"

NOW ANALYZE THE TOPIC AND RETURN ONLY THE JSON OBJECT.
No explanations, no markdown, no code fences - PURE JSON ONLY.
"""
    
    try:
        response = gemini_client.models.generate_content(
            model='gemini-2.5-flash',
            contents=strategy_prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.7
            )
        )
        
        strategy_text = response.text.strip()
        strategy_text = strategy_text.replace('```json', '').replace('```', '').strip()
        
        strategy = json.loads(strategy_text)
        
        # ⭐ Validate and ensure titles are present
        if 'youtube_title' not in strategy or not strategy['youtube_title']:
            # Fallback: create from content_title
            strategy['youtube_title'] = strategy.get('content_title', topic)[:70]
        
        if 'wordpress_title' not in strategy or not strategy['wordpress_title']:
            strategy['wordpress_title'] = strategy.get('content_title', topic)[:60]
        
        # Ensure YouTube title is under 70 chars (YouTube's limit)
        if len(strategy['youtube_title']) > 70:
            strategy['youtube_title'] = strategy['youtube_title'][:70].rsplit(' ', 1)[0]
        
        # Ensure WordPress title is under 60 chars (SEO best practice)
        if len(strategy['wordpress_title']) > 60:
            strategy['wordpress_title'] = strategy['wordpress_title'][:60].rsplit(' ', 1)[0]
        
        print(f"✅ AI Strategy Generated:")
        print(f"   Format: {strategy.get('primary_format')}")
        print(f"   Audience: {strategy.get('target_audience')}")
        print(f"   Goal: {strategy.get('business_goal')}")
        print(f"   Tone: {strategy.get('brand_tone')}")
        print(f"   Content Title: {strategy.get('content_title')}")
        print(f"   WordPress Title: {strategy.get('wordpress_title')}")
        print(f"   YouTube Title: {strategy.get('youtube_title')}")
        
        return strategy
        
    except Exception as e:
        print(f"❌ AI strategy generation failed: {e}")
        # Fallback to safe defaults
        fallback_title = topic[:60] if len(topic) <= 60 else topic[:60].rsplit(' ', 1)[0]
        return {
            "primary_format": "Campaign",
            "target_audience": "General audience interested in " + topic,
            "business_goal": "Awareness",
            "brand_tone": "Friendly & Witty",
            "brand_color_hex": "#007bff",
            "word_count": 500,
            "item_count": 3,
            "video_duration_seconds": 30,
            "content_title": fallback_title,
            "wordpress_title": fallback_title,
            "youtube_title": fallback_title[:70],
            "meta_description": f"Discover everything about {topic}. Click to learn more."
        }
    

# --- 3. CORE PHASE 2 FUNCTIONS ---

def research_and_gap_analysis(request: ContentRequest,search_query: str = None) -> ResearchData:
    """Steps 2.1 & 2.2: Uses Tavily for search, then Gemini for structured analysis."""
    
    if not gemini_client or not tavily_client:
        raise HTTPException(status_code=500, detail="API clients not initialized.")

    print("\n--- DEBUG: STEP 2.1 & 2.2 STARTING (Tavily/Gemini) ---")
    
    
    if search_query:
        tavily_query = search_query
    else:
        # Fallback truncation
        tavily_query = f"trends about {request.topic_idea[:200]}"
    
    if len(tavily_query) > 380:
        tavily_query = tavily_query[:380].rsplit(' ', 1)[0]
    
    print(f"DEBUG: Using Tavily query ({len(tavily_query)} chars): {tavily_query}")
    try:
        tavily_results = tavily_client.search(
            query=tavily_query,
            search_depth="advanced",
            max_results=2,
            include_raw_content=True
        )
    except Exception as e:
        print(f"DEBUG: Tavily search failed: {e}")
        raise HTTPException(status_code=500, detail=f"Tavily Search Failed: {e}")

    search_snippets = "\n---\n".join([r['content'] for r in tavily_results['results']])
    top_urls = [r['url'] for r in tavily_results['results']]
    print(f"DEBUG: Tavily retrieved {len(top_urls)} URLs.")

    # --- 3B. GEMINI ANALYSIS (Gap Identification & Synthesis) ---
    gemini_prompt = f"""
You are a strategic analyst. Generate a valid JSON object only, with no additional text, markdown, or code fences.

Based on the search snippets below and these strategy inputs:
- AUDIENCE: {request.target_audience}
- GOAL: {request.business_goal}
- TOPIC: {request.topic_idea}

Generate a JSON object with exactly these keys:
1. "target_keywords": An array of 3-5 high-value, long-tail keywords as strings
2. "content_gap_analysis": A single string describing the biggest missed topic or unique angle

IMPORTANT: Return ONLY the JSON object. No explanation, no markdown formatting, no code fences.

Search snippets:
{search_snippets}
"""
    
    try:
        response = gemini_client.models.generate_content(
            model='gemini-2.5-flash',
            contents=gemini_prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            )
        )
        
        raw_gemini_text = response.text.strip()
        print(f"DEBUG: Raw Gemini response: {raw_gemini_text[:200]}...")
        
        raw_gemini_text = raw_gemini_text.replace('json', '').replace('', '').strip()
        
        analysis_data = json.loads(raw_gemini_text)
        
    except json.JSONDecodeError as e:
        print(f"DEBUG: JSON Parsing Failed: {e}")
        print(f"DEBUG: Raw response was: {raw_gemini_text if 'raw_gemini_text' in locals() else 'No response received'}")
        raise HTTPException(status_code=500, detail={"error": "Gemini analysis failed to return valid JSON.", "raw_llm_response": raw_gemini_text if 'raw_gemini_text' in locals() else "No response"})
    except Exception as e:
        print(f"DEBUG: Gemini analysis failed: {e}")
        raise HTTPException(status_code=500, detail=f"Gemini analysis failed: {e}")
    
    return ResearchData(
        target_keywords=analysis_data.get('target_keywords', []),
        top_competitor_urls=top_urls,
        content_gap_analysis=analysis_data.get('content_gap_analysis', 'No gap defined.')
    )


def calculate_word_count_for_duration(seconds: int) -> int:
    """
    Calculate approximate word count for speech duration.
    Average speaking pace: 150 words per minute (2.5 words per second)
    For natural, clear speech: 130-140 WPM (2.2-2.3 words per second)
    """
    words_per_second = 2.3
    return int(seconds * words_per_second)


def strategic_synthesis_and_blueprint(request: ContentRequest, research_data: ResearchData) -> CreativeBlueprint:
    """Step 2.3: Uses Groq/Gemini for rapid synthesis and structured blueprint generation, outputting final prompts."""
    
    if not groq_client:
        raise HTTPException(status_code=500, detail="Groq client not initialized.")
    
    print("\n--- DEBUG: STEP 2.3 STARTING (Synthesis) ---")

    video_word_count = None
    video_duration_info = ""
    if request.video_duration_seconds:
        video_word_count = calculate_word_count_for_duration(request.video_duration_seconds)
        max_words_allowed = int(request.video_duration_seconds * 3.0)  # 30s × 3.0 = 90 words
        video_word_count = min(video_word_count, max_words_allowed)
        video_duration_info = f"\nVideo Duration: {request.video_duration_seconds} seconds (Target: {video_word_count} words for natural speech)"

    synthesis_prompt = f"""
You are an elite Creative Strategist at a world-class AI Content Studio. Your mission is to transform the strategic intelligence provided below into a Unified Creative Blueprint. The output must be a single JSON object that contains three fields named blog_text_prompt, image_prompt, and video_prompt. Each field must contain plain English text only. Do not use backticks, markdown formatting, headings, bullets, numbered lists, or nested JSON. The text inside each field must be a single continuous paragraph. Do not escape quotes or newlines - write normal text. The content inside each field must be self-contained so that another agent, receiving that field alone, can generate exceptional output.

Strategic Intelligence Provided:
Core Topic: {request.topic_idea}
Unique Angle: {research_data.content_gap_analysis}
Brand Tone: {request.brand_tone}
Brand Color: {request.brand_color_hex}
Business Objective: {request.business_goal}
Target Keywords: {research_data.target_keywords}
Format Specification: {request.primary_format}, Length: {request.word_count or request.video_duration_seconds}{video_duration_info}

Your Task:
Create three standalone prompt texts: one for generating a long-form blog article, one for generating a hero image, and one for generating video speech script.

CRITICAL REQUIREMENTS FOR video_prompt:
The video_prompt field must generate a SPEECH SCRIPT ONLY - pure spoken words that will be converted to audio using text-to-speech technology (ElevenLabs). This is NOT a description or instruction, it is the ACTUAL WORDS that will be spoken aloud.

For video_prompt, you must:
- Generate EXACTLY {video_word_count if video_word_count else '50-70'} words. This is MANDATORY.
- MAXIMUM ALLOWED: {int(request.video_duration_seconds * 2.8) if request.video_duration_seconds else 80} words.
- COUNT YOUR WORDS as you write. Stop immediately when you reach the limit.
- Write as if you are the narrator speaking directly to the viewer
- Use short, punchy sentences that sound natural when spoken aloud
- Include natural pauses (use periods and commas thoughtfully)
- Avoid complex words or jargon that are hard to pronounce
- Make it engaging, dynamic, and hook the listener immediately
- Match the {request.brand_tone} tone perfectly
- DO NOT include ANY stage directions, descriptions, or meta-instructions
- DO NOT include phrases like "Say this:" or "The script is:" - just write the pure speech text
- THIS IS CRITICAL: The word count MUST match {video_word_count if video_word_count else '100-150'} words for the audio to fit the {request.video_duration_seconds if request.video_duration_seconds else 30} second duration
- Also Focus on the Product & the core idea behind it. It should not be like you are just generating the script that's totally off from the product and not showing anything about the actual product.Keep it like your are advertising the product and it's relevancy.
- The video duration is  {request.video_duration_seconds}.
- You can give about 38 words in 15 seconds.
- You can give about 75 words in 30 seconds.
- You can give about 113 words in 45 seconds.
- You can give about 150 words in 60 seconds.

Example of CORRECT video_prompt output:
"Hey there. Ever wondered why your morning routine feels so chaotic? Here's the truth. You're not broken. Your system is. In the next thirty seconds, I'm going to show you three micro-habits that will transform your entire day. No fluff. No BS. Just results. Ready? Let's dive in."

Example of WRONG video_prompt output:
"Create a video script about morning routines. The narrator should sound energetic and discuss three habits. Include a hook at the beginning."

The image_prompt should describe a hero image with variation, showing the actual product beautifully with photorealistic quality.Focus should be on product . The colour, brand tone should also be focussed.Each Prompt should be different for the images because it should feel like all the images are same .
The image should shows the brand product in such a way that customer get's attracted toward it .Must have a focus on Brand Color: {request.brand_color_hex} for either core product or background .In prompt ,mention the colour by convert the hex code .
Note :- Coluour must be there in the image generation prompt .It's mandatory .Convert hexcode into correct exact colour .

The blog length should be within {request.item_count} mentioned in the blog prompt.Be strict about the word limit of the blog prompt   .
Return ONLY valid JSON with this exact structure (no code fences, no markdown):
{{"blog_text_prompt": "your blog prompt text here", "image_prompt": "your image prompt text here", "video_prompt": "your direct speech script here"}}
"""
    
    try:
        response = gemini_client.models.generate_content(
            model='gemini-2.5-flash',
            contents=synthesis_prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.8
            )
        )
        
        blueprint_text = response.text.strip()
        print("DEBUG: Raw Blueprint Received.")
        print(blueprint_text[:500])
        
        blueprint_text = blueprint_text.replace('json', '').replace('', '').strip()
        
        blueprint_data = json.loads(blueprint_text)  
        
        for key in ['blog_text_prompt', 'image_prompt', 'video_prompt']:
            if key not in blueprint_data:
                blueprint_data[key] = f"Generate content for {key}"
            elif not isinstance(blueprint_data[key], str):
                blueprint_data[key] = str(blueprint_data[key])

        if request.video_duration_seconds and 'video_prompt' in blueprint_data:
            actual_word_count = len(blueprint_data['video_prompt'].split())
            expected_word_count = calculate_word_count_for_duration(request.video_duration_seconds)
            max_words_allowed = int(request.video_duration_seconds * 3.0)
            
            print(f"\n📊 Script Word Count Check:")
            print(f"   Generated: {actual_word_count} words")
            print(f"   Expected: {expected_word_count} words")
            print(f"   Maximum allowed: {max_words_allowed} words")
            
            # ⭐ TRIM IF TOO LONG
            if actual_word_count > max_words_allowed:
                print(f"⚠️  Script too long! Trimming from {actual_word_count} to {max_words_allowed} words")
                words = blueprint_data['video_prompt'].split()
                blueprint_data['video_prompt'] = ' '.join(words[:max_words_allowed])
                actual_word_count = len(blueprint_data['video_prompt'].split())
                print(f"✅ Trimmed script to {actual_word_count} words")
            
            # ⭐ REGENERATE IF TOO SHORT
            elif actual_word_count < expected_word_count * 0.8:
                print(f"⚠️  Script too short ({actual_word_count} words), regenerating...")
                
                # Retry with more explicit instructions
                retry_prompt = f"""The previous script was too short. Generate a speech script with EXACTLY {expected_word_count} words (currently you have {actual_word_count} words, you need {expected_word_count - actual_word_count} MORE words).

Topic: {request.topic_idea}
Duration: {request.video_duration_seconds} seconds
Required word count: {expected_word_count} words

Write a natural, conversational speech script that is EXACTLY {expected_word_count} words. Add more details, examples, and enthusiasm to reach the word count. This is the ACTUAL speech that will be spoken, not a description.

Return ONLY the script text, no JSON, no formatting."""
                
                retry_response = gemini_client.models.generate_content(
                    model='gemini-2.5-flash',
                    contents=retry_prompt,
                    config=types.GenerateContentConfig(
                        temperature=0.9
                    )
                )
                
                blueprint_data['video_prompt'] = retry_response.text.strip()
                actual_word_count = len(blueprint_data['video_prompt'].split())
                print(f"✅ Regenerated script: {actual_word_count} words")
        return CreativeBlueprint(**blueprint_data)

    except json.JSONDecodeError as e:
        print(f"DEBUG: JSON Parsing failed during synthesis: {e}")
        print(f"DEBUG: Problematic JSON: {blueprint_text[:500]}")
        raise HTTPException(status_code=500, detail={"error": f"Synthesis failed - invalid JSON: {e}", "raw_llm_response": blueprint_text[:1000]})
    except Exception as e:
        print(f"DEBUG: Synthesis failed: {e}")
        raise HTTPException(status_code=500, detail={"error": f"Synthesis failed: {e}", "raw_llm_response": blueprint_text if 'blueprint_text' in locals() else "No response"})


def vary_image_prompt(base_prompt: str, index: int) -> str:
    """
    Creates distinct, high-quality prompts by combining a unique camera angle, 
    a unique lighting style, and a unique abstract background from fixed lists.
    """
    
    # 🧪 EXPANDED: List of pre-defined, abstract, varied backgrounds (18 items).
     

    # 🧪 EXPANDED: List of composition variations (18 items).
    composition_variations = [
        "low angle shot, wide cinematic framing",
        "extreme close-up, shallow depth of field",
        "overhead flat lay, minimalist composition",
        "medium shot, rule of thirds, dynamic angle",
        "high-angle perspective, clean floor",
        "isometric 3D render view, technical drawing style",
        "Dutch angle (canted frame), dynamic energy",
        "close-up macro shot, focus on texture",
        "long shot, emphasizing product scale",
        "panoramic framing, ultra-wide view",
        "focus stacking, edge-to-edge sharpness",
        "silhouette against a bright light source",
        "centered composition, strong symmetry",
        "diagonal composition, leading lines",
        "stack composition, product repeated vertically",
        "split composition, two balanced halves",
        "wide-angle lens distortion, dynamic foreground",
        "shallow depth of field, sharp foreground subject",
    ]
    
    # 🧪 EXPANDED: List of style and lighting variations (18 items).
    style_variations = [
        "dramatic rim lighting, rich contrast",
        "soft daylight, warm pastels",
         
         
        "moody chiaroscuro lighting",
        "bright studio photography, clean white balance",
        "backlit, ethereal glow",
        "high key lighting, pure white look",
        "low key lighting, dark and dramatic",
        "subsurface scattering, glowing effect",
        "volumetric lighting, dust particles visible",
        "soft box lighting, commercial quality",
        "hard direct light, sharp shadows",
        "cross-hatch lighting, security camera aesthetic",
        "magenta and cyan split lighting",
        "iridescent finish, changing colors",
        "diffused natural light, soft shadows"
    ]
    
    # Use index to cycle through all three lists independently
     
    comp_tag = composition_variations[index % len(composition_variations)]
    style_tag = style_variations[index % len(style_variations)]
    
    # Clean up base prompt from LLM
    base_prompt = base_prompt.strip().rstrip(',').rstrip('.')
    
    # Move quality and style modifiers to the END
    quality_suffix = "photorealistic, 8K, ultra-detailed, cinematic" 
    
    # ⭐ CONSTRUCT THE NEW PROMPT: 
    # 1. LLM Core (Subject, Color, Tone)
    # 2. Hard-Coded Background (Guaranteed variety)
    # 3. Hard-Coded Style/Composition
    # 4. Hard-Coded Quality
    new_prompt = f"{base_prompt},{comp_tag}, {style_tag}, {quality_suffix}"
    
    # FINAL CHECK: ENSURE prompt is under the recommended 300 chars
    if len(new_prompt) > 300:
        new_prompt = new_prompt[:300].rsplit(',', 1)[0]
    
    return new_prompt

# --- PHASE 3 GENERATION FUNCTIONS ---

def generate_blog_text(prompt: str) -> str:
    """Generates a blog post using Groq's LLM."""
    if not groq_client:
        raise HTTPException(status_code=500, detail="Groq client not initialized for text generation.")
    
    print("\n--- DEBUG: GENERATING BLOG TEXT (Groq) ---")
    try:
        response = groq_client.chat.completions.create(
            messages=[
                {"role": "system", "content": "You are a world-class content writer."},
                {"role": "user", "content": prompt + "Does not include meta description & keywords info ,just only provides the blog & nothing else ."+"Word length must be within :{request.}"}
            ],
            model="llama-3.1-8b-instant",
            temperature=0.7
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"DEBUG: Blog text generation failed: {e}")
        raise HTTPException(status_code=500, detail=f"Blog text generation failed: {e}")


def generate_image(prompt: str, image_filename: str = "output_image.png", seed: Optional[int] = None) -> str:
    """
    Generates an image using Fireworks AI FLUX.1-schnell-fp8 model.
    """
    FIREWORKS_API_KEY = os.getenv("FIREWORKS_API_KEY")
    if not FIREWORKS_API_KEY:
        raise HTTPException(status_code=500, detail="Fireworks API key not available for image generation.")

    API_URL = "https://api.fireworks.ai/inference/v1/workflows/accounts/fireworks/models/flux-1-schnell-fp8/text_to_image"
    
    headers = {
        "Content-Type": "application/json",
        "Accept": "image/jpeg",
        "Authorization": f"Bearer {FIREWORKS_API_KEY}",
    }
    
    MAX_PROMPT_LENGTH = 300
    if len(prompt) > MAX_PROMPT_LENGTH:
        print(f"⚠  Prompt too long ({len(prompt)} chars), truncating to {MAX_PROMPT_LENGTH}")
        prompt = prompt[:MAX_PROMPT_LENGTH].rsplit(' ', 1)[0]
    
    payload = {"prompt": prompt}
    if seed is not None:
        payload["seed"] = seed

    print(f"\n--- DEBUG: GENERATING IMAGE: {image_filename} (Fireworks AI) ---")
    print(f"📝 Prompt ({len(prompt)} chars): {prompt[:100]}...")
    
    try:
        response = requests.post(API_URL, headers=headers, json=payload, timeout=60)
        
        if response.status_code == 200:
            # FIX: Remove the duplicate "generated_content" prefix
            file_path = image_filename  # Already contains full path
            os.makedirs(os.path.dirname(file_path), exist_ok=True)
            
            with open(file_path, "wb") as f:
                f.write(response.content)
            
            file_size = len(response.content) / 1024
            print(f"✅ Image generated → {file_path} ({file_size:.1f} KB)")
            return file_path
        else:
            print(f"❌ Error generating image: {response.status_code}, {response.text}")
            raise HTTPException(status_code=500, detail=f"Image generation failed: {response.status_code}, {response.text}")
    except requests.exceptions.Timeout:
        raise HTTPException(status_code=500, detail="Image generation timed out.")
    except Exception as e:
        print(f"DEBUG: Image generation failed: {e}")
        raise HTTPException(status_code=500, detail=f"Image generation failed: {e}")
    
def save_blog_to_file(blog_content: str, topic: str, timestamp: str = None) -> str:
    """
    Save blog content to a markdown file.
    Returns the file path.
    """
    if timestamp is None:
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    
    safe_topic = sanitize_filename(topic)
    blog_folder = f"generated_content/blogs/{timestamp}_{safe_topic}"
    os.makedirs(blog_folder, exist_ok=True)
    
    blog_filename = f"{blog_folder}/{safe_topic}_blog.md"
    
    try:
        with open(blog_filename, "w", encoding="utf-8") as f:
            f.write(f"# {topic}\n\n")
            f.write(f"Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n")
            f.write("---\n\n")
            f.write(blog_content)
        
        print(f"✅ Blog saved to: {blog_filename}")
        return blog_filename
    except Exception as e:
        print(f"❌ Error saving blog: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to save blog: {e}")


def sanitize_filename(text: str, max_length: int = 50) -> str:
    """
    Sanitize text to create safe folder/file names.
    """
    # 1. Truncate and keep only alphanumeric/space/hyphen
    # Note: Your original code had an extra empty string in the conditional which is non-standard but worked
    safe_text = "".join(c if c.isalnum() or c in (' ', '-') else '' for c in text[:max_length])
    
    # 2. Trim whitespace, replace spaces with single underscore
    safe_text = safe_text.strip().replace(' ', '_')
    
    # 3. Use re.sub to replace one or more underscores ('_+') with a single underscore ('_')
    safe_text = re.sub('_+', '_', safe_text)
    
    # 4. Strip leading/trailing underscores
    return safe_text.strip('_')


def sanitize_youtube_title(title: str) -> str:
    """Sanitize title for YouTube (max 70 chars)"""
    if len(title) > 70:
        return title[:70].rsplit(' ', 1)[0]
    return title


def is_wordpress_connected(request: Request) -> bool:
    """Stub function - returns False since WordPress is not connected"""
    return False


def is_youtube_connected(request: Request) -> bool:
    """Stub function - returns False since YouTube is not connected"""
    return False


# --- 4. FASTAPI ENDPOINT & PIPELINE ---

app = FastAPI(title="AI Content Agent Backend")

# Add SessionMiddleware to your FastAPI app (add this after app = FastAPI(...))
app.add_middleware(
    SessionMiddleware,
    secret_key=SECRET_KEY,
    session_cookie="content_agent_session",
    max_age=3600,
    same_site="lax",
    https_only=False
)

from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

os.makedirs("generated_content", exist_ok=True)

origins = [
    "http://localhost:8501",
    "http://localhost:3000",
    "http://127.0.0.1:8000",
    "http://localhost:8000",
    "null"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:8501",
        "http://localhost:3000",
    ], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/generated_content", StaticFiles(directory="generated_content"), name="generated_content")


# =============================================================================
# WORDPRESS OAUTH ROUTES
# =============================================================================

@app.get("/wordpress/connect")
async def wordpress_connect():
    """Redirect user to WordPress for authorization"""
    auth_url = get_authorization_url()
    return RedirectResponse(url=auth_url)


@app.get("/callback")
async def wordpress_callback(
    request: Request,
    code: str = None,
    state: str = None,
    error: str = None,
    error_description: str = None
):
    """Handle WordPress OAuth callback"""
    try:
        result = handle_oauth_callback(request, code, state, error, error_description)
        return RedirectResponse(url="http://localhost:5500/index.html?wp_connected=true", status_code=303)  # ✅ CORRECT
    except HTTPException as e:
        return RedirectResponse(
            url=f"http://localhost:5500/index.html?wp_error={e.detail}",  # ✅ CORRECT
            status_code=303
        )


@app.get("/wordpress/disconnect")
async def wordpress_disconnect(request: Request):
    """Disconnect WordPress account"""
    result = disconnect_wordpress(request)
    return result


@app.get("/wordpress/status")
async def wordpress_status(request: Request):
    """Check WordPress connection status"""
    is_connected = is_wordpress_connected(request)
    session_data = get_session_data(request)
    
    return {
        "connected": is_connected,
        "blog_id": session_data['blog_id'],
        "sites": session_data['user_sites']
    }

# =============================================================================
# YOUTUBE OAUTH ROUTES
# =============================================================================

@app.get("/youtube/connect")
async def youtube_connect(request: Request):
    """Redirect user to Google for YouTube authorization"""
    auth_url = get_youtube_authorization_url(request)
    return RedirectResponse(url=auth_url)


@app.get("/youtube/callback")
async def youtube_callback(
    request: Request,
    code: str = None,
    state: str = None,
    error: str = None
):
    """Handle YouTube OAuth callback"""
    try:
        result = handle_youtube_oauth_callback(request, state, code, error)
        return RedirectResponse(
            url="http://localhost:5500/index.html?yt_connected=true",  #
            status_code=303
        )
    except HTTPException as e:
        return RedirectResponse(
            url=f"http://localhost:5500/index.html?yt_error={e.detail}", 
            status_code=303
        )


@app.get("/youtube/disconnect")
async def youtube_disconnect(request: Request):
    """Disconnect YouTube account"""
    result = disconnect_youtube(request)
    return result


@app.get("/youtube/status")
async def youtube_status(request: Request):
    """Check YouTube connection status"""
    is_connected = is_youtube_connected(request)
    session_data = get_youtube_session_data(request)
    
    return {
        "connected": is_connected,
        "has_token": session_data['has_token']
    }


@app.get("/youtube/verify-channel")
async def youtube_verify_channel(request: Request):
    """Verify YouTube channel"""
    result = verify_youtube_channel(request)
    return result



# Add this to your backend main.py, update the submit_content_brief endpoint:

@app.post("/submit-content-brief")
async def submit_content_brief(request: Request, content_request: ContentRequest):
    """
    Generate content with AI-determined strategy and optionally auto-publish
    """
    if not all([groq_client, gemini_client, tavily_client, HF_TOKEN]):
        raise HTTPException(status_code=500, detail="API clients or HF_TOKEN failed to initialize.")

    print(f"\n🎯 Content Request Received: {content_request.topic_idea}")
    
    # ⭐ NEW: If user didn't provide parameters, let AI decide
    if not content_request.primary_format:
        print("📊 No format specified - Using AI to determine strategy...")
        ai_strategy = determine_content_strategy(content_request.topic_idea)
        tavily_search_query = ai_strategy.get("tavily_search_query", content_request.topic_idea[:350])
        # Fill in missing fields with AI decisions
        content_request.primary_format = ai_strategy.get("primary_format", "Campaign")
        content_request.target_audience = ai_strategy.get("target_audience", "General audience")
        content_request.business_goal = ai_strategy.get("business_goal", "Awareness")
        content_request.brand_tone = ai_strategy.get("brand_tone", "Friendly & Witty")
        content_request.brand_color_hex = ai_strategy.get("brand_color_hex", "#007bff")
        
        # ⭐ NEW: Store AI-generated titles
        content_title = ai_strategy.get("content_title", content_request.topic_idea)
        wordpress_title = ai_strategy.get("wordpress_title", content_request.topic_idea[:60])
        youtube_title = ai_strategy.get("youtube_title", content_request.topic_idea[:70])
        
        # Set counts based on format
        if content_request.primary_format == 'Blog Post':
            content_request.word_count = ai_strategy.get("word_count", 500)
        elif content_request.primary_format == 'Image':
            content_request.item_count = ai_strategy.get("item_count", 3)
        elif content_request.primary_format == 'Video':
            content_request.video_duration_seconds = ai_strategy.get("video_duration_seconds", 30)
        elif content_request.primary_format == 'Campaign':
            content_request.word_count = ai_strategy.get("word_count", 500)
            content_request.item_count = ai_strategy.get("item_count", 3)
            content_request.video_duration_seconds = ai_strategy.get("video_duration_seconds", 30)
    else:
        # If format was provided manually, create simple titles
        content_title = content_request.topic_idea
        wordpress_title = content_request.topic_idea[:60]
        youtube_title = sanitize_youtube_title(content_request.topic_idea)
    
    # ⭐ Also fill in any other missing fields
    if not content_request.target_audience:
        content_request.target_audience = "General audience"
    if not content_request.business_goal:
        content_request.business_goal = "Awareness"
    if not content_request.brand_tone:
        content_request.brand_tone = "Friendly & Witty"
    
    print(f"\n✅ Final Strategy:")
    print(f"   Format: {content_request.primary_format}")
    print(f"   Audience: {content_request.target_audience}")
    print(f"   Goal: {content_request.business_goal}")
    print(f"   Tone: {content_request.brand_tone}")

    # ⭐ REST OF THE CODE STAYS EXACTLY THE SAME
    print(f"\n--- PHASE 1 COMPLETE: Starting Research for {content_request.topic_idea} ---")
    
    research_result = research_and_gap_analysis(content_request,search_query=tavily_search_query  )
    synthesis_result = strategic_synthesis_and_blueprint(content_request, research_result)
    
    # ⭐ CRITICAL: Initialize ALL variables at the TOP before any if/elif blocks
    generated_blog_content = None
    blog_file_path = None
    generated_image_paths = []
    video_path = None
    video_thumbnail_path = None
    video_folder = None
    wordpress_publish_result = None
    youtube_publish_result = None
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_topic = sanitize_filename(content_request.topic_idea)
    youtube_title = sanitize_youtube_title(content_request.topic_idea)
    # ⭐ CRITICAL: Check connections ONCE at the top
    wp_connected = is_wordpress_connected(request)
    yt_connected = is_youtube_connected(request)
    
    if content_request.primary_format == 'Blog Post':
        print("\n📝 Generating blog post...")
        generated_blog_content = generate_blog_text(synthesis_result.blog_text_prompt)
        
        blog_file_path = save_blog_to_file(
            blog_content=generated_blog_content,
            topic=content_request.topic_idea,
            timestamp=timestamp
        )
        
        if wp_connected:
            try:
                print("📤 Publishing blog to WordPress...")
                wordpress_publish_result = publish_blog_to_wordpress(
                    request=request,
                    title=wordpress_title,
                    content=generated_blog_content,
                    featured_image_path=None
                )
                print(f"✅ Blog published to WordPress: {wordpress_publish_result['post_url']}")
            except Exception as e:
                print(f"⚠️  WordPress publish failed: {e}")
                wordpress_publish_result = {"error": str(e)}
        
    elif content_request.primary_format == 'Image':
        num_images = content_request.item_count or 1
        images_folder = f"generated_content/images/{timestamp}_{safe_topic}"
        os.makedirs(images_folder, exist_ok=True)
        
        print(f"🖼  Generating {num_images} images...")
        for i in range(num_images):
            image_filename = f"{images_folder}/image_{i+1:02d}.png"
            unique_prompt = vary_image_prompt(synthesis_result.image_prompt, i)
            
            random_seed = random.randint(1, 10000000)
            generated_image_paths.append(generate_image(
                unique_prompt, 
                image_filename,
                seed=random_seed
            ))
            time.sleep(0.01)
        
        if wp_connected and generated_image_paths:
            try:
                print("📤 Publishing images to WordPress...")
                wordpress_publish_result = publish_images_to_wordpress(
                    request=request,
                    image_paths=generated_image_paths,
                    post_title=f"{wordpress_title} - Gallery"
                )
                print(f"✅ Images published to WordPress: {wordpress_publish_result['post_url']}")
            except Exception as e:
                print(f"⚠️  WordPress publish failed: {e}")
                wordpress_publish_result = {"error": str(e)}
    
    elif content_request.primary_format == 'Video':
        print("\n🎬 Generating video...")
        
        video_folder = f"generated_content/videos/{timestamp}_{safe_topic}"
        frames_folder = f"{video_folder}/frames"
        os.makedirs(frames_folder, exist_ok=True)
        
        video_thumbnail_path = f"{video_folder}/thumbnail.png"
        video_output_filename = f"{video_folder}/{safe_topic}_final.mp4"
        audio_filename = f"{video_folder}/{safe_topic}_audio.mp3"
        
        generate_image(synthesis_result.image_prompt, video_thumbnail_path)
        
        should_add_logo = (content_request.user_tier == 'free')
        logo_file_path = "backend/assets/logo.png"
        
        if should_add_logo and not os.path.exists(logo_file_path):
            print(f"⚠  Logo file not found, continuing without logo")
            should_add_logo = False
        
        try:
            video_script = synthesis_result.video_prompt
            video_duration = content_request.video_duration_seconds or 30
            
            video_path = create_video_from_text(
                text=video_script,
                duration=video_duration,
                output_video=video_output_filename,
                audio_output=audio_filename,
                frames_folder=frames_folder,
                thumbnail_path=video_thumbnail_path,
                seed=random.randint(1, 10000000),
                add_subtitles=True,
                subtitle_style="netflix",
                add_logo=should_add_logo,
                logo_path=logo_file_path if should_add_logo else None,
                logo_position="bottom-right",
                logo_size=150
            )
            
            print(f"✅ Video generated successfully: {video_path}")
            
            if yt_connected:
                try:
                    print("📤 Publishing video to YouTube...")
                    youtube_publish_result = publish_video_to_youtube(
                        request=request,
                        video_file_path=video_path,
                        title=youtube_title,  # ⭐ USE AI TITLE
                description=f"Watch: {content_title}",  # ⭐ USE AI TITLE
                        privacy="unlisted"
                    )
                    print(f"✅ Video published to YouTube: {youtube_publish_result['video_url']}")
                except Exception as e:
                    print(f"⚠️  YouTube publish failed: {e}")
                    youtube_publish_result = {"error": str(e)}
                    
        except Exception as e:
            print(f"❌ Video generation failed: {e}")
            raise HTTPException(status_code=500, detail=f"Video generation failed: {str(e)}")

    elif content_request.primary_format == 'Campaign':
        print("\n🎯 Generating full campaign...")
        
        # 1. Generate Blog
        print("📝 Generating blog post...")
        generated_blog_content = generate_blog_text(synthesis_result.blog_text_prompt)
        blog_file_path = save_blog_to_file(
            blog_content=generated_blog_content,
            topic=content_request.topic_idea,
            timestamp=timestamp
        )
        
        # 2. Generate Images
        num_images = content_request.item_count or 2
        images_folder = f"generated_content/images/{timestamp}_{safe_topic}_campaign"
        os.makedirs(images_folder, exist_ok=True)
        
        print(f"🖼  Generating {num_images} images...")
        for i in range(num_images):
            image_filename = f"{images_folder}/image_{i+1:02d}.png"
            unique_prompt = vary_image_prompt(synthesis_result.image_prompt, i)
            
            random_seed = random.randint(1, 10000000)
            generated_image_paths.append(generate_image(
                unique_prompt,
                image_filename,
                seed=random_seed
            ))
            time.sleep(0.01)
        
        # 3. Generate Video
        print("🎬 Generating campaign video...")
        video_folder = f"generated_content/videos/{timestamp}_{safe_topic}_campaign"
        frames_folder = f"{video_folder}/frames"
        os.makedirs(frames_folder, exist_ok=True)
        
        video_thumbnail_path = f"{video_folder}/thumbnail.png"
        video_output_filename = f"{video_folder}/{safe_topic}_final.mp4"
        audio_filename = f"{video_folder}/{safe_topic}_audio.mp3"
        
        generate_image(synthesis_result.image_prompt, video_thumbnail_path)
        
        should_add_logo = (content_request.user_tier == 'free')
        logo_file_path = "backend/assets/logo.png"
        
        if should_add_logo and not os.path.exists(logo_file_path):
            should_add_logo = False
        
        try:
            video_script = synthesis_result.video_prompt
            video_duration = content_request.video_duration_seconds or 30
            
            video_path = create_video_from_text(
                text=video_script,
                duration=video_duration,
                output_video=video_output_filename,
                audio_output=audio_filename,
                frames_folder=frames_folder,
                thumbnail_path=video_thumbnail_path,
                seed=random.randint(1, 10000000),
                add_subtitles=True,
                subtitle_style="netflix",
                add_logo=should_add_logo,
                logo_path=logo_file_path if should_add_logo else None,
                logo_position="bottom-right",
                logo_size=150
            )
            
            print(f"✅ Campaign content generation complete!")
            
        except Exception as e:
            print(f"❌ Campaign video generation failed: {e}")
            raise HTTPException(status_code=500, detail=f"Campaign video generation failed: {str(e)}")

        # ⭐ PUBLISH TO WORDPRESS (Blog + Images)
        if wp_connected:
            try:
                print("📤 Publishing campaign to WordPress...")
                featured_image = generated_image_paths[0] if generated_image_paths else None
                
                wordpress_publish_result = publish_blog_to_wordpress(
                    request=request,
                    title=wordpress_title, 
                    content=generated_blog_content,
                    featured_image_path=featured_image
                )
                print(f"✅ Campaign published to WordPress: {wordpress_publish_result['post_url']}")
            except Exception as e:
                print(f"⚠️  WordPress publish failed: {e}")
                wordpress_publish_result = {"error": str(e)}
         
        # ⭐ PUBLISH TO YOUTUBE (Video)
        if yt_connected:
            try:
                print("📤 Publishing campaign video to YouTube...")
                youtube_publish_result = publish_video_to_youtube(
                    request=request,
                    video_file_path=video_path,
                    title=youtube_title,  # ⭐ USE AI TITLE
            description=f"Full campaign: {content_title}",  # ⭐ USE AI TITLE
                    privacy="unlisted"
                )
                print(f"✅ Campaign video published to YouTube: {youtube_publish_result['video_url']}")
            except Exception as e:
                print(f"⚠️  YouTube publish failed: {e}")
                youtube_publish_result = {"error": str(e)}
    # ⭐ Return response - all variables are now properly defined
    final_blueprint = {
        "status": "success",
        "message": "Content generation complete!",
        "inputs": content_request.model_dump(exclude_none=True),
        "research_data": research_result.model_dump(),
        "creative_blueprint": synthesis_result.model_dump(),
        "generated_content": {
            "blog_post": generated_blog_content,
            "blog_file_path": blog_file_path,
            "image_file_paths": generated_image_paths,
            "video_file_path": video_path,
            "video_thumbnail_path": video_thumbnail_path,
            "video_folder": video_folder
        },
        "wordpress": {
            "connected": wp_connected,
            "publish_result": wordpress_publish_result
        },
        "youtube": {
            "connected": yt_connected,
            "publish_result": youtube_publish_result
        }
    }

    print("✅ ALL CONTENT GENERATED AND SAVED!")
    if wordpress_publish_result and "post_url" in wordpress_publish_result:
        print(f"🌐 Published to WordPress: {wordpress_publish_result['post_url']}")
    if youtube_publish_result and "video_url" in youtube_publish_result:
        print(f"📺 Published to YouTube: {youtube_publish_result['video_url']}")
    
    return final_blueprint


@app.get("/video/{filename}")
async def get_video(filename: str):
    """Serve generated video files"""
    video_path = f"generated_content/{filename}"
    if os.path.exists(video_path):
        return FileResponse(
            video_path,
            media_type="video/mp4",
            filename=filename
        )
    raise HTTPException(status_code=404, detail="Video not found")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
