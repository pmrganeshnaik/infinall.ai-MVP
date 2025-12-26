#!/usr/bin/env python3
import os, json, shutil, subprocess, requests, stat, sys
from pathlib import Path

# Hardcoded API keys
GEMINI_API_KEY = "AIzaSyAEbaY1OOaFaesZIrbxoG2PWW7vzzTilfE"
GEMINI_MODEL = "models/gemini-2.5-flash"
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta"
GITHUB_TOKEN =os.getenv("GITHUB_TOKEN")
GITHUB_MODELS_API_KEY = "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"
GITHUB_MODELS_URL = "https://models.inference.ai.azure.com/chat/completions"
SERPER_API_KEY = "d030ad3a0fb8669f4b2214faef2d0bf0489dca330e87b9f77578b3454ee56c63"
UNSPLASH_ACCESS_KEY = "KA2Icn0E9b2cuh8sBnzfgmCafs79Ct3e9RlyWGHf1Xw"
AIRTABLE_TOKEN = "pat9qBb2OyTPTr9NR.5f9ce91923e387df0361005c557f659461c060eca2cc201eb66d9046607c8ab8"
NEXT_PUBLIC_AIRTABLE_BASE_ID = "apprcXQorDX8CEnkF"
NEXT_PUBLIC_AIRTABLE_TABLE_NAME = "OriMind"
TAVILY_API_KEY = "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"
STABILITY_API_KEY = "sk-QtZ51K27Ed92D9CAwHAyjG0cwr1bdxM95Ws4XjB7UgTIla1v"
OPENAI_API_KEY = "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"
SUPABASE_URL = "https://yqolsqaizlklnyogkzmm.supabase.co"
SUPABASE_PROJECT_ID = "yqolsqaizlklnyogkzmm"
SUPABASE_JWT_PRIVATE_KEY = "6I3zTNe3riDsFilJ5Iv4vV/bHX+rB55D3mT8TxhiegkoiLgrIaA9GcVhEJCZa/eIa8iT8KHyFVOo6IyaCaG+TA=="
SUPABASE_JWT_KEY_ID = "4064060c-4518-48e6-9909-fb9ce1db65ad"
SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxb2xzcWFpemxrbG55b2drem1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NjYxNjcsImV4cCI6MjA3OTI0MjE2N30.IXk2my2zjOZ5fIdX_tCOH-DjyZPPqr5vrTGJHSJMNgc"
SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlxb2xzcWFpemxrbG55b2drem1tIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzY2NjE2NywiZXhwIjoyMDc5MjQyMTY3fQ.CwmPrRJBe7ncenUoaG0q1Ci379uhfz8x65V3zngFX4o"
NEXT_PUBLIC_WEBSITE_NAME = "varshithanonymous"
VERCEL_ENABLED = "true"
VERCEL_TOKEN = "Cu4IzNIJIZhm4eLiWMDOKvwS"
DEFAULT_TEMPERATURE = "0.9"
MAX_TOKENS = "16000"
#!/usr/bin/env python3
import os, json, shutil, subprocess, requests, stat, re, random
from pathlib import Path
from dotenv import load_dotenv

def load_env_manual():
    env_file = Path('.env')
    if env_file.exists():
        try:
            with open(env_file, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith('#') and '=' in line:
                        key, value = line.split('=', 1)
                        os.environ[key.strip()] = value.strip().strip('"').strip("'")
        except: pass

try: load_dotenv()
except: load_env_manual()

def get_colors():
    palettes = [
        {'from': 'indigo-900', 'via': 'purple-900', 'to': 'pink-900', 'a1': 'indigo-500', 'a2': 'purple-500'},
        {'from': 'blue-900', 'via': 'cyan-900', 'to': 'teal-900', 'a1': 'blue-500', 'a2': 'cyan-500'},
        {'from': 'violet-900', 'via': 'fuchsia-900', 'to': 'pink-900', 'a1': 'violet-500', 'a2': 'fuchsia-500'},
        {'from': 'slate-900', 'via': 'blue-900', 'to': 'indigo-900', 'a1': 'blue-500', 'a2': 'indigo-500'},
        {'from': 'emerald-900', 'via': 'teal-900', 'to': 'cyan-900', 'a1': 'emerald-500', 'a2': 'teal-500'},
        {'from': 'rose-900', 'via': 'pink-900', 'to': 'fuchsia-900', 'a1': 'rose-500', 'a2': 'pink-500'},
    ]
    return random.choice(palettes)

def ai_generate_title(topic):
    api_key = os.getenv('GITHUB_MODELS_API_KEY')
    if not api_key:
        return topic.title()
    
    try:
        response = requests.post('https://models.inference.ai.azure.com/chat/completions', headers={
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json'
        }, json={
            'messages': [{'role': 'user', 'content': f'Generate a catchy 2-3 word brand name for: {topic}. Return ONLY the name, nothing else.'}],
            'model': 'gpt-4o',
            'temperature': 0.7,
            'max_tokens': 20
        }, timeout=30)
        result = response.json()
        if 'choices' in result:
            return result['choices'][0]['message']['content'].strip().replace('"', '').replace("'", '')
    except:
        pass
    return topic.title()

def ai_generate_feature_titles(features, topic):
    api_key = os.getenv('GITHUB_MODELS_API_KEY')
    if not api_key:
        return [extract_title(f) for f in features]
    
    try:
        features_text = '\n'.join([f'{i+1}. {feat[:100]}' for i, feat in enumerate(features)])
        response = requests.post('https://models.inference.ai.azure.com/chat/completions', headers={
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json'
        }, json={
            'messages': [{'role': 'user', 'content': f'Generate catchy 2-4 word titles for these {topic} features. Return ONLY titles separated by newlines:\n{features_text}'}],
            'model': 'gpt-4o',
            'temperature': 0.7,
            'max_tokens': 100
        }, timeout=30)
        result = response.json()
        if 'choices' in result:
            titles = result['choices'][0]['message']['content'].strip().split('\n')
            return [t.strip().lstrip('0123456789.-) ') for t in titles if t.strip()][:len(features)]
    except:
        pass
    return [extract_title(f) for f in features]

def tavily_research(topic):
    api_key = os.getenv('TAVILY_API_KEY')
    if not api_key:
        feature_list = [f'Feature {i+1}' for i in range(8)]
        return {'title': topic.title(), 'description': f'{topic} platform', 'features': feature_list, 'content': '', 'feature_titles': [f'Feature {i+1}' for i in range(8)], 'testimonial_titles': ['Great Service', 'Highly Recommended', 'Best Decision']}
    
    try:
        response = requests.post('https://api.tavily.com/search', json={
            'api_key': api_key,
            'query': f'{topic} features benefits overview',
            'search_depth': 'advanced',
            'max_results': 5
        }, timeout=30)
        data = response.json()
        
        results = data.get('results', [])
        all_content = ' '.join([r.get('content', '') for r in results])
        
        # Extract features
        features = []
        sentences = all_content.split('.')
        for sent in sentences:
            if any(w in sent.lower() for w in ['feature', 'benefit', 'capability', 'offer', 'provide']):
                clean = sent.strip()
                if 20 < len(clean) < 150:
                    features.append(clean)
                    if len(features) >= 8: break
        
        brand_title = ai_generate_title(topic)
        feature_list = features[:8] if features else [f'Feature {i+1}' for i in range(8)]
        feature_titles = ai_generate_feature_titles(feature_list, topic)
        
        return {
            'title': brand_title,
            'description': sentences[0][:200] if sentences else f'{topic} platform',
            'features': feature_list,
            'content': all_content[:2000],
            'feature_titles': feature_titles if len(feature_titles) == len(feature_list) else [extract_title(f) for f in feature_list],
            'testimonial_titles': ['Game Changer', 'Exceeded Expectations', 'Outstanding Results']
        }
    except Exception as e:
        print(f"[WARNING] Research failed: {e}")
        brand_title = ai_generate_title(topic)
        feature_list = [f'Feature {i+1}' for i in range(8)]
        return {'title': brand_title, 'description': f'{topic} platform', 'features': feature_list, 'content': '', 'feature_titles': [f'Feature {i+1}' for i in range(8)], 'testimonial_titles': ['Great Service', 'Highly Recommended', 'Best Decision']}

def extract_title(text):
    words = text.split()[:4]
    title = ' '.join(words).replace(',', '').replace('.', '')
    return title.title() if len(title) > 5 else text.split()[0].title() if text else 'Feature'

def get_unsplash_images(topic, count=10):
    api_key = os.getenv('UNSPLASH_ACCESS_KEY')
    if not api_key:
        return [f'https://images.unsplash.com/photo-1557821552-17105176677c?w=800' for _ in range(count)]
    
    try:
        response = requests.get(f'https://api.unsplash.com/search/photos', params={
            'query': topic,
            'per_page': count,
            'orientation': 'landscape'
        }, headers={'Authorization': f'Client-ID {api_key}'}, timeout=10)
        data = response.json()
        images = [img['urls']['regular'] for img in data.get('results', [])[:count]]
        return images if images else [f'https://images.unsplash.com/photo-1557821552-17105176677c?w=800' for _ in range(count)]
    except:
        return [f'https://images.unsplash.com/photo-1557821552-17105176677c?w=800' for _ in range(count)]

def create_home(research, colors, images):
    icons = ['🚀', '⚡', '🎯', '💎', '🔥', '⭐', '🎨', '🌟']
    feature_titles = research.get('feature_titles', [extract_title(f) for f in research['features'][:8]])
    features = '\n'.join([f'''
            <div className="group p-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-gradient-to-br hover:from-{colors['a1']}/20 hover:to-{colors['a2']}/20 hover:border-{colors['a1']} hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] transition-all duration-500 hover:scale-105 hover:-translate-y-2">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-{colors['a1']} to-{colors['a2']} flex items-center justify-center text-2xl mb-4 group-hover:rotate-12 group-hover:scale-110 transition-all duration-500">{icons[i]}</div>
              <h3 className="text-xl font-bold text-white mb-3 group-hover:text-{colors['a1']} transition-colors">{feature_titles[i] if i < len(feature_titles) else extract_title(feat)}</h3>
              <p className="text-white/70 group-hover:text-white/90 transition-colors">{feat[:120]}</p>
            </div>''' for i, feat in enumerate(research['features'][:8])])
    
    test_titles = research.get('testimonial_titles', ['Great Service', 'Highly Recommended', 'Best Decision'])
    testimonials = [
        {'name': 'Sarah Johnson', 'role': 'CEO at TechCorp', 'text': 'Absolutely game-changing platform! Increased our productivity by 300%.', 'rating': 5, 'title': test_titles[0]},
        {'name': 'Michael Chen', 'role': 'Product Manager', 'text': 'Best investment we made this year. The ROI was immediate.', 'rating': 5, 'title': test_titles[1] if len(test_titles) > 1 else 'Highly Recommended'},
        {'name': 'Emily Rodriguez', 'role': 'Startup Founder', 'text': 'Intuitive, powerful, and exactly what we needed to scale.', 'rating': 5, 'title': test_titles[2] if len(test_titles) > 2 else 'Best Decision'}
    ]
    testimonials_html = '\n'.join([f'''
            <div className="p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-{colors['a1']} hover:shadow-[0_0_40px_rgba(99,102,241,0.6)] transition-all duration-500 hover:scale-105">
              <h3 className="text-xl font-bold text-{colors['a1']} mb-3">{t['title']}</h3>
              <div className="flex gap-1 mb-4">{"⭐" * t['rating']}</div>
              <p className="text-white/80 mb-6 italic">"{t['text']}"</p>
              <div className="flex items-center gap-4">
                <img src="{images[5 + i]}" alt="{t['name']}" className="w-12 h-12 rounded-full object-cover" />
                <div>
                  <div className="text-white font-bold">{t['name']}</div>
                  <div className="text-white/60 text-sm">{t['role']}</div>
                </div>
              </div>
            </div>''' for i, t in enumerate(testimonials)])
    
    return f'''"use client";
import Link from 'next/link';

export default function Home() {{
  return (
    <div className="min-h-screen bg-gradient-to-br from-{colors['from']} via-{colors['via']} to-{colors['to']}">
      <style jsx global>{{`
        @keyframes float {{ 0%, 100% {{ transform: translateY(0); }} 50% {{ transform: translateY(-20px); }} }}
        @keyframes glow {{ 0%, 100% {{ box-shadow: 0 0 20px rgba(99,102,241,0.5); }} 50% {{ box-shadow: 0 0 40px rgba(99,102,241,0.8); }} }}
        @keyframes slideIn {{ from {{ opacity: 0; transform: translateY(30px); }} to {{ opacity: 1; transform: translateY(0); }} }}
        .animate-float {{ animation: float 3s ease-in-out infinite; }}
        .animate-glow {{ animation: glow 2s ease-in-out infinite; }}
        .animate-slide-in {{ animation: slideIn 0.6s ease-out; }}
        html {{ scroll-behavior: smooth; }}
      `}}</style>
      <nav className="fixed w-full top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} bg-clip-text text-transparent">{research['title']}</div>
          <div className="hidden md:flex gap-6 text-white/80">
            <a href="#home" className="hover:text-{colors['a1']} hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.8)] transition-all">Home</a>
            <a href="#features" className="hover:text-{colors['a1']} hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.8)] transition-all">Features</a>
            <a href="#about" className="hover:text-{colors['a1']} hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.8)] transition-all">About</a>
            <a href="#testimonials" className="hover:text-{colors['a1']} hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.8)] transition-all">Testimonials</a>
            <a href="#pricing" className="hover:text-{colors['a1']} hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.8)] transition-all">Pricing</a>
            <a href="#contact" className="hover:text-{colors['a1']} hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.8)] transition-all">Contact</a>
          </div>
          <Link href="/login" className="px-6 py-2 rounded-full bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} text-white font-semibold hover:scale-110 hover:shadow-[0_0_30px_rgba(99,102,241,0.8)] transition-all duration-300">Sign In</Link>
        </div>
      </nav>

      <section id="home" className="pt-32 pb-20 px-6 animate-slide-in relative overflow-hidden min-h-screen flex items-center">
        <div className="absolute inset-0"><img src="{images[4]}" alt="Hero" className="w-full h-full object-cover" /></div>
        <div className="absolute inset-0 bg-gradient-to-b from-{colors['from']}/90 via-{colors['from']}/70 to-{colors['from']}"></div>
        <div className="max-w-7xl mx-auto text-center space-y-8 relative z-10">
          <div className="inline-block px-4 py-2 rounded-full bg-{colors['a1']}/20 border border-{colors['a1']}/50 text-{colors['a1']} text-sm font-semibold mb-4 animate-float">🚀 Next Generation Platform</div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white animate-slide-in">{research['title']}</h1>
          <p className="text-xl text-white/70 max-w-3xl mx-auto animate-slide-in">{research['description']}</p>
          <div className="flex gap-4 justify-center">
            <button className="px-8 py-4 rounded-full bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} text-white font-bold hover:scale-110 hover:shadow-[0_0_40px_rgba(99,102,241,0.8)] transition-all duration-300">Get Started</button>
            <button className="px-8 py-4 rounded-full bg-white/10 border border-white/20 text-white font-bold hover:bg-white/20 hover:border-{colors['a1']} hover:shadow-[0_0_30px_rgba(99,102,241,0.6)] transition-all duration-300">Watch Demo</button>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-4">Key Features</h2>
          <p className="text-xl text-white/70 text-center mb-16">Discover what makes us different</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features}
          </div>
        </div>
      </section>

      <section id="about" className="py-20 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold text-white">About {research['title']}</h2>
            <p className="text-lg text-white/70">{research['content'][:500]}</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-{colors['a1']} hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] transition-all duration-300">
                <div className="text-3xl font-bold text-{colors['a1']}">99.9%</div>
                <div className="text-white/70">Uptime</div>
              </div>
              <div className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-{colors['a2']} hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all duration-300">
                <div className="text-3xl font-bold text-{colors['a2']}">10M+</div>
                <div className="text-white/70">Users</div>
              </div>
            </div>
          </div>
          <div className="h-96 rounded-2xl overflow-hidden border border-white/10 animate-float"><img src="{images[0]}" alt="About" className="w-full h-full object-cover" /></div>
        </div>
      </section>

      <section id="testimonials" className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-4">What Our Clients Say</h2>
          <p className="text-xl text-white/70 text-center mb-16">Trusted by thousands worldwide</p>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials_html}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"><img src="{images[8]}" alt="Pricing" className="w-full h-full object-cover" /></div>
        <div className="absolute inset-0 bg-gradient-to-t from-{colors['from']} via-transparent to-{colors['from']}"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-4">Simple Pricing</h2>
          <p className="text-xl text-white/70 text-center mb-16">Choose the plan that fits your needs</p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-{colors['a1']} hover:shadow-[0_0_40px_rgba(99,102,241,0.6)] hover:scale-105 transition-all duration-500">
              <h3 className="text-2xl font-bold text-white mb-2">Starter</h3>
              <div className="text-4xl font-bold text-white mb-6">$29<span className="text-lg text-white/60">/mo</span></div>
              <ul className="space-y-3 text-white/70 mb-8">
                <li>✓ 10 Projects</li>
                <li>✓ 100GB Storage</li>
                <li>✓ Email Support</li>
              </ul>
              <button className="w-full py-3 rounded-full bg-white/10 border border-white/20 text-white font-semibold hover:bg-{colors['a1']} hover:border-{colors['a1']} hover:shadow-[0_0_20px_rgba(99,102,241,0.8)] transition-all">Get Started</button>
            </div>
            <div className="p-8 rounded-2xl bg-gradient-to-br from-{colors['a1']}/20 to-{colors['a2']}/20 border-2 border-{colors['a1']} shadow-[0_0_40px_rgba(99,102,241,0.6)] scale-105 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} text-white text-sm font-bold animate-glow">POPULAR</div>
              <h3 className="text-2xl font-bold text-white mb-2">Pro</h3>
              <div className="text-4xl font-bold text-white mb-6">$99<span className="text-lg text-white/60">/mo</span></div>
              <ul className="space-y-3 text-white/70 mb-8">
                <li>✓ Unlimited Projects</li>
                <li>✓ 1TB Storage</li>
                <li>✓ Priority Support</li>
              </ul>
              <button className="w-full py-3 rounded-full bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} text-white font-semibold hover:scale-110 hover:shadow-[0_0_30px_rgba(99,102,241,0.9)] transition-all">Get Started</button>
            </div>
            <div className="p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-{colors['a2']} hover:shadow-[0_0_40px_rgba(168,85,247,0.6)] hover:scale-105 transition-all duration-500">
              <h3 className="text-2xl font-bold text-white mb-2">Enterprise</h3>
              <div className="text-4xl font-bold text-white mb-6">Custom</div>
              <ul className="space-y-3 text-white/70 mb-8">
                <li>✓ Everything in Pro</li>
                <li>✓ Custom Solutions</li>
                <li>✓ Dedicated Support</li>
              </ul>
              <button className="w-full py-3 rounded-full bg-white/10 border border-white/20 text-white font-semibold hover:bg-{colors['a2']} hover:border-{colors['a2']} hover:shadow-[0_0_20px_rgba(168,85,247,0.8)] transition-all">Contact Sales</button>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-4">Get In Touch</h2>
          <p className="text-xl text-white/70 text-center mb-12">We'd love to hear from you</p>
          <form className="space-y-6 p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-{colors['a1']} hover:shadow-[0_0_40px_rgba(99,102,241,0.4)] transition-all duration-500">
            <input type="text" placeholder="Name" className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 outline-none focus:border-{colors['a1']} focus:shadow-[0_0_20px_rgba(99,102,241,0.5)] transition-all" />
            <input type="email" placeholder="Email" className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 outline-none focus:border-{colors['a1']} focus:shadow-[0_0_20px_rgba(99,102,241,0.5)] transition-all" />
            <textarea rows={{6}} placeholder="Message" className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 outline-none focus:border-{colors['a1']} focus:shadow-[0_0_20px_rgba(99,102,241,0.5)] transition-all resize-none"></textarea>
            <button type="submit" className="w-full py-4 rounded-xl bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} text-white font-bold hover:scale-105 hover:shadow-[0_0_40px_rgba(99,102,241,0.8)] transition-all">Send Message</button>
          </form>
        </div>
      </section>

      <footer className="py-12 px-6 bg-slate-900/80 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center text-white/60">
          <p>&copy; 2024 {research['title']}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}}'''

def create_login(research, colors, images):
    return f'''"use client";
import {{ useState }} from 'react';
import Link from 'next/link';

export default function Login() {{
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-{colors['from']} via-{colors['via']} to-{colors['to']} p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0"><img src="{images[4]}" alt="Login" className="w-full h-full object-cover opacity-30" /></div>
        <div className="absolute inset-0 bg-gradient-to-br from-{colors['from']}/80 via-{colors['via']}/80 to-{colors['to']}/80"></div>
        <div className="relative z-10"><Link href="/" className="inline-flex items-center gap-3"><img src="{images[0]}" alt="Logo" className="w-12 h-12 rounded-xl object-cover" /><span className="text-3xl font-bold text-white">{research['title']}</span></Link></div>
        <div className="relative z-10 space-y-6"><h1 className="text-5xl font-bold text-white leading-tight">Welcome back to the future</h1><p className="text-xl text-white/80">Join thousands transforming their workflow.</p><div className="flex gap-8 pt-4"><div><div className="text-4xl font-bold text-white">10M+</div><div className="text-white/70">Users</div></div><div><div className="text-4xl font-bold text-white">99.9%</div><div className="text-white/70">Uptime</div></div></div></div>
      </div>
      <div className="w-full lg:w-1/2 bg-white flex items-center justify-center p-8"><div className="w-full max-w-md space-y-8"><div><h2 className="text-4xl font-bold text-gray-900 mb-2">Sign in</h2><p className="text-gray-600">Welcome back! Please enter your details.</p></div><form className="space-y-6"><div><label className="block text-sm font-medium text-gray-700 mb-2">Email</label><input type="email" value={{email}} onChange={{(e) => setEmail(e.target.value)}} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-{colors['a1']} outline-none" placeholder="Enter your email" /></div><div><label className="block text-sm font-medium text-gray-700 mb-2">Password</label><div className="relative"><input type={{showPassword ? 'text' : 'password'}} value={{password}} onChange={{(e) => setPassword(e.target.value)}} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-{colors['a1']} outline-none" placeholder="Enter password" /><button type="button" onClick={{() => setShowPassword(!showPassword)}} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">{{showPassword ? '👁️' : '👁️🗨️'}}</button></div></div><button type="submit" className="w-full py-3 bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} text-white font-semibold rounded-xl hover:shadow-lg hover:scale-[1.02] transition">Sign in</button></form><div className="relative"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300"></div></div><div className="relative flex justify-center text-sm"><span className="px-4 bg-white text-gray-500">Or continue with</span></div></div><div className="grid grid-cols-3 gap-3"><button className="py-3 border border-gray-300 rounded-xl hover:bg-gray-50 flex items-center justify-center"><svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg></button><button className="py-3 border border-gray-300 rounded-xl hover:bg-gray-50 flex items-center justify-center"><svg className="w-5 h-5" viewBox="0 0 24 24" fill="#181717"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg></button><button className="py-3 border border-gray-300 rounded-xl hover:bg-gray-50 flex items-center justify-center"><svg className="w-5 h-5" viewBox="0 0 24 24" fill="#000000"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg></button></div><p className="text-center text-sm text-gray-600">Don't have an account? <Link href="/signup" className="font-medium text-{colors['a1']}">Sign up</Link></p></div></div>
    </div>
  );
}}'''

def create_signup(research, colors, images):
    return f'''"use client";
import {{ useState }} from 'react';
import Link from 'next/link';

export default function Signup() {{
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-{colors['from']} via-{colors['via']} to-{colors['to']} p-12 flex-col justify-between relative overflow-hidden"><div className="absolute inset-0"><img src="{images[8]}" alt="Signup" className="w-full h-full object-cover opacity-30" /></div><div className="absolute inset-0 bg-gradient-to-br from-{colors['from']}/80 via-{colors['via']}/80 to-{colors['to']}/80"></div><div className="relative z-10"><Link href="/" className="inline-flex items-center gap-3"><img src="{images[0]}" alt="Logo" className="w-12 h-12 rounded-xl object-cover" /><span className="text-3xl font-bold text-white">{research['title']}</span></Link></div><div className="relative z-10 space-y-6"><h1 className="text-5xl font-bold text-white">Start your journey</h1><p className="text-xl text-white/80">Join our community today.</p></div></div>
      <div className="w-full lg:w-1/2 bg-white flex items-center justify-center p-8"><div className="w-full max-w-md space-y-8"><div><h2 className="text-4xl font-bold text-gray-900 mb-2">Create account</h2><p className="text-gray-600">Get started with your free account</p></div><form className="space-y-5"><div><label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label><input type="text" value={{name}} onChange={{(e) => setName(e.target.value)}} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-{colors['a1']} outline-none" placeholder="John Doe" /></div><div><label className="block text-sm font-medium text-gray-700 mb-2">Email</label><input type="email" value={{email}} onChange={{(e) => setEmail(e.target.value)}} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-{colors['a1']} outline-none" placeholder="john@example.com" /></div><div><label className="block text-sm font-medium text-gray-700 mb-2">Password</label><input type="password" value={{password}} onChange={{(e) => setPassword(e.target.value)}} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-{colors['a1']} outline-none" placeholder="••••••••" /></div><button type="submit" className="w-full py-3 bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} text-white font-semibold rounded-xl hover:shadow-lg hover:scale-[1.02] transition">Create account</button></form><p className="text-center text-sm text-gray-600">Already have an account? <Link href="/login" className="font-medium text-{colors['a1']}">Sign in</Link></p></div></div>
    </div>
  );
}}
'''

def create_about(research, colors, images):
    return f'''"use client";
import Link from 'next/link';

export default function About() {{
  return (
    <div className="min-h-screen bg-gradient-to-br from-{colors['from']} via-{colors['via']} to-{colors['to']}">
      <nav className="fixed w-full top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} bg-clip-text text-transparent">{research['title']}</Link>
          <Link href="/" className="text-white/80 hover:text-white">Home</Link>
        </div>
      </nav>
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-white mb-8 text-center">About Us</h1>
          <div className="mb-8 rounded-2xl overflow-hidden h-64"><img src="{images[9]}" alt="About" className="w-full h-full object-cover" /></div>
          <p className="text-xl text-white/70 mb-12">{research['content'][:600]}</p>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-white/5 border border-white/10 text-center">
              <div className="text-4xl font-bold text-{colors['a1']}">10M+</div>
              <div className="text-white/70">Users</div>
            </div>
            <div className="p-6 rounded-xl bg-white/5 border border-white/10 text-center">
              <div className="text-4xl font-bold text-{colors['a2']}">99.9%</div>
              <div className="text-white/70">Uptime</div>
            </div>
            <div className="p-6 rounded-xl bg-white/5 border border-white/10 text-center">
              <div className="text-4xl font-bold text-{colors['a1']}">24/7</div>
              <div className="text-white/70">Support</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}}
'''

def create_services(research, colors, images):
    service_icons = ['📊', '🔧', '💻', '🛡️', '🌐', '💡']
    feature_titles = research.get('feature_titles', [extract_title(f) for f in research['features'][:6]])
    services = '\n'.join([f'''<div className="p-8 rounded-xl bg-white/5 border border-white/10 hover:border-{colors['a1']}/50 transition group">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-{colors['a1']} to-{colors['a2']} flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-all">{service_icons[i]}</div>
              <h3 className="text-2xl font-bold text-white mb-4">{feature_titles[i] if i < len(feature_titles) else extract_title(feat)}</h3>
              <p className="text-white/70">{feat[:100]}</p>
            </div>''' for i, feat in enumerate(research['features'][:6])])
    return f'''"use client";
import Link from 'next/link';

export default function Services() {{
  return (
    <div className="min-h-screen bg-gradient-to-br from-{colors['from']} via-{colors['via']} to-{colors['to']}">
      <nav className="fixed w-full top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} bg-clip-text text-transparent">{research['title']}</Link>
          <Link href="/" className="text-white/80 hover:text-white">Home</Link>
        </div>
      </nav>
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl font-bold text-white mb-16 text-center">Our Services</h1>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services}
          </div>
        </div>
      </section>
    </div>
  );
}}
'''

def create_blog(research, colors, images):
    return f'''"use client";
import Link from 'next/link';

export default function Blog() {{
  return (
    <div className="min-h-screen bg-gradient-to-br from-{colors['from']} via-{colors['via']} to-{colors['to']}">
      <nav className="fixed w-full top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} bg-clip-text text-transparent">{research['title']}</Link>
          <Link href="/" className="text-white/80 hover:text-white">Home</Link>
        </div>
      </nav>
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl font-bold text-white mb-16 text-center">Blog</h1>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-{colors['a1']}/50 transition">
              <div className="h-48 rounded-lg overflow-hidden mb-4"><img src="{images[1]}" alt="Blog" className="w-full h-full object-cover" /></div>
              <h3 className="text-xl font-bold text-white mb-2">Getting Started Guide</h3>
              <p className="text-white/70 mb-4">Learn how to get started with {research['title']}</p>
              <Link href="#" className="text-{colors['a1']} hover:text-white">Read more →</Link>
            </div>
            <div className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-{colors['a1']}/50 transition">
              <div className="h-48 rounded-lg overflow-hidden mb-4"><img src="{images[2]}" alt="Blog" className="w-full h-full object-cover" /></div>
              <h3 className="text-xl font-bold text-white mb-2">Best Practices</h3>
              <p className="text-white/70 mb-4">Tips and tricks for maximum productivity</p>
              <Link href="#" className="text-{colors['a1']} hover:text-white">Read more →</Link>
            </div>
            <div className="p-6 rounded-xl bg-white/5 border border-white/10 hover:border-{colors['a1']}/50 transition">
              <div className="h-48 rounded-lg overflow-hidden mb-4"><img src="{images[3]}" alt="Blog" className="w-full h-full object-cover" /></div>
              <h3 className="text-xl font-bold text-white mb-2">Case Studies</h3>
              <p className="text-white/70 mb-4">Success stories from our customers</p>
              <Link href="#" className="text-{colors['a1']} hover:text-white">Read more →</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}}
'''

def create_contact(research, colors):
    return f'''"use client";
import {{ useState }} from 'react';
import Link from 'next/link';

export default function Contact() {{
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-{colors['from']} via-{colors['via']} to-{colors['to']}">
      <nav className="fixed w-full top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} bg-clip-text text-transparent">{research['title']}</Link>
          <Link href="/" className="text-white/80 hover:text-white">Home</Link>
        </div>
      </nav>
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-5xl font-bold text-white mb-8 text-center">Contact Us</h1>
          <form className="space-y-6 p-8 rounded-2xl bg-white/5 border border-white/10">
            <input type="text" value={{name}} onChange={{(e) => setName(e.target.value)}} placeholder="Name" className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 outline-none focus:border-{colors['a1']}" />
            <input type="email" value={{email}} onChange={{(e) => setEmail(e.target.value)}} placeholder="Email" className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 outline-none focus:border-{colors['a1']}" />
            <textarea rows={{6}} value={{message}} onChange={{(e) => setMessage(e.target.value)}} placeholder="Message" className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 outline-none focus:border-{colors['a1']} resize-none"></textarea>
            <button type="submit" className="w-full py-4 rounded-xl bg-gradient-to-r from-{colors['a1']} to-{colors['a2']} text-white font-bold hover:scale-105 transition">Send Message</button>
          </form>
        </div>
      </section>
    </div>
  );
}}'''

def deploy(project_dir, project_name):
    os.chdir(project_dir)
    print("\n[DEPLOY] Initializing Git repository...")
    subprocess.run(["git", "init"], capture_output=True)
    subprocess.run(["git", "add", "."], capture_output=True)
    subprocess.run(["git", "commit", "-m", "Initial commit"], capture_output=True)
    
    print("[DEPLOY] Creating GitHub repository...")
    headers = {"Authorization": f"token {os.getenv('GITHUB_TOKEN')}", "Accept": "application/vnd.github.v3+json"}
    response = requests.post("https://api.github.com/user/repos", headers=headers, json={"name": project_name, "private": False})
    
    if response.status_code == 201:
        repo_url = response.json()["clone_url"].replace("https://", f"https://{os.getenv('GITHUB_TOKEN')}@")
        print("[DEPLOY] Pushing to GitHub...")
        subprocess.run(["git", "remote", "add", "origin", repo_url], capture_output=True)
        subprocess.run(["git", "branch", "-M", "main"], capture_output=True)
        subprocess.run(["git", "push", "-u", "origin", "main"], capture_output=True)
        print(f"[SUCCESS] GitHub: {response.json()['html_url']}")
        
        print("\n[DEPLOY] Waiting for GitHub to process...")
        import time
        time.sleep(5)
        
        print("[DEPLOY] Starting Vercel deployment...")
        vercel_token = os.getenv('VERCEL_TOKEN')
        vercel_headers = {"Authorization": f"Bearer {vercel_token}", "Content-Type": "application/json"}
        github_repo = response.json()["full_name"]
        
        # Create project and deploy
        print(f"[VERCEL] Creating project '{project_name}'...")
        project_payload = {
            "name": project_name,
            "framework": "nextjs",
            "gitRepository": {
                "type": "github",
                "repo": github_repo
            }
        }
        
        proj_response = requests.post("https://api.vercel.com/v9/projects", headers=vercel_headers, json=project_payload, timeout=30)
        
        if proj_response.status_code in [200, 201]:
            print(f"[VERCEL] Project created successfully")
        elif proj_response.status_code == 409:
            print(f"[VERCEL] Project already exists, using existing")
        else:
            print(f"[VERCEL] Project creation status: {proj_response.status_code}")
        
        import time
        time.sleep(3)
        
        # Get GitHub repo ID
        github_api_response = requests.get(f"https://api.github.com/repos/{github_repo}", headers={"Authorization": f"token {os.getenv('GITHUB_TOKEN')}"}, timeout=10)
        repo_id = github_api_response.json().get('id') if github_api_response.status_code == 200 else None
        
        # Trigger deployment
        print(f"[VERCEL] Triggering deployment...")
        deploy_payload = {
            "name": project_name,
            "gitSource": {
                "type": "github",
                "repo": github_repo,
                "ref": "main",
                "repoId": repo_id
            },
            "target": "production",
            "projectSettings": {
                "framework": "nextjs"
            }
        }
        
        deploy_response = requests.post("https://api.vercel.com/v13/deployments", headers=vercel_headers, json=deploy_payload, timeout=60)
        
        if deploy_response.status_code in [200, 201]:
            deploy_data = deploy_response.json()
            deployment_id = deploy_data.get('id') or deploy_data.get('uid')
            deployment_url = deploy_data.get('url', f'{project_name}.vercel.app')
            
            print(f"[VERCEL] Deployment initiated successfully")
            print(f"[VERCEL] Deployment ID: {deployment_id}")
            print(f"[VERCEL] URL: https://{deployment_url}")
            print(f"\n{'='*80}")
            print(f"BUILD LOGS:")
            print(f"{'='*80}\n")
            
            # Monitor deployment with logs
            for i in range(120):
                time.sleep(2)
                
                status_response = requests.get(f"https://api.vercel.com/v13/deployments/{deployment_id}", headers=vercel_headers, timeout=10)
                
                if status_response.status_code == 200:
                    status_data = status_response.json()
                    state = status_data.get('readyState', 'QUEUED')
                    
                    if state == 'READY':
                        final_url = status_data.get('url', deployment_url)
                        print(f"\n{'='*80}")
                        print(f"BUILD SUCCESSFUL")
                        print(f"{'='*80}")
                        print(f"\nLIVE WEBSITE: https://{final_url}")
                        print(f"\n{'='*80}\n")
                        return
                    elif state == 'ERROR':
                        print(f"\n{'='*80}")
                        print(f"BUILD FAILED")
                        print(f"{'='*80}\n")
                        return
                    elif state == 'BUILDING':
                        if i % 3 == 0:
                            print(f"[BUILD] Building Next.js application...")
                    elif state == 'QUEUED':
                        if i % 3 == 0:
                            print(f"[BUILD] Queued for deployment...")
                    elif state == 'INITIALIZING':
                        if i % 3 == 0:
                            print(f"[BUILD] Initializing build environment...")
            
            print(f"\n[WARNING] Build taking longer than expected")
            print(f"[INFO] Check status at: https://{deployment_url}")
        else:
            print(f"\n[ERROR] Deployment failed with status {deploy_response.status_code}")
            try:
                error_data = deploy_response.json()
                print(f"Error: {error_data.get('error', {}).get('message', 'Unknown error')}")
            except:
                print(f"Response: {deploy_response.text[:200]}")
            print(f"\n[INFO] Deploy manually: https://vercel.com/new")
    else:
        print(f"[ERROR] GitHub repo creation failed: {response.status_code}")

def main():
    print("\n" + "="*80)
    print("WEBSITE GENERATOR")
    print("="*80)
    
    # Accept topic from command-line args; fall back to a default
    if len(sys.argv) > 1:
        topic = " ".join(sys.argv[1:]).strip()
    else:
        topic = os.environ.get("CODING_AGENT_TOPIC", "AI platform")
    
    print(f"\n[INFO] Researching '{topic}'...")
    research = tavily_research(topic)
    colors = get_colors()
    images = get_unsplash_images(topic, 10)
    
    print(f"[INFO] Title: {research['title']}")
    print(f"[INFO] Images: {len(images)} from Unsplash")
    print(f"[INFO] Feature Titles: {', '.join(research.get('feature_titles', [])[:3])}...")
    print(f"[INFO] Colors: {colors['from']} -> {colors['via']} -> {colors['to']}")
    print(f"[INFO] Features: {len(research['features'])}")
    print(f"[INFO] Sections: Home, Features, About, Testimonials, Pricing, Contact")
    print(f"[INFO] Pages: Login, Signup, About, Services, Blog, Contact")
    
    project_name = re.sub(r'[^a-z0-9-]', '', research['title'].lower().replace(' ', '-'))[:30]
    project_dir = Path.cwd() / project_name
    
    if project_dir.exists():
        shutil.rmtree(project_dir, onerror=lambda f, p, _: (os.chmod(p, stat.S_IWRITE), f(p)))
    
    project_dir.mkdir()
    
    layout = f"""import './globals.css';
export const metadata = {{ title: '{research['title']}' }};
export default function RootLayout({{ children }}) {{
  return <html lang="en"><body>{{children}}</body></html>;
}}"""
    
    files = {
        "package.json": json.dumps({"name": project_name, "version": "1.0.0", "scripts": {"dev": "next dev", "build": "next build", "start": "next start"}, "dependencies": {"next": "14.2.3", "react": "^18.2.0", "react-dom": "^18.2.0"}, "devDependencies": {"tailwindcss": "^3.4.1", "autoprefixer": "^10.4.17", "postcss": "^8.4.33"}}, indent=2),
        ".gitignore": "node_modules\n.next\n.env\n",
        "next.config.js": "module.exports = { reactStrictMode: true };",
        "tailwind.config.js": "module.exports = { content: ['./app/**/*.{js,jsx}'], theme: { extend: {} }, plugins: [] };",
        "postcss.config.js": "module.exports = { plugins: { tailwindcss: {}, autoprefixer: {} } };",
        "app/layout.jsx": layout,
        "app/globals.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\nbody { @apply bg-slate-900 text-white; }",
        "app/page.jsx": create_home(research, colors, images),
        "app/login/page.jsx": create_login(research, colors, images),
        "app/signup/page.jsx": create_signup(research, colors, images),
        "app/about/page.jsx": create_about(research, colors, images),
        "app/services/page.jsx": create_services(research, colors, images),
        "app/blog/page.jsx": create_blog(research, colors, images),
        "app/contact/page.jsx": create_contact(research, colors)
    }
    
    for filepath, content in files.items():
        full_path = project_dir / filepath
        full_path.parent.mkdir(parents=True, exist_ok=True)
        full_path.write_text(content, encoding='utf-8')
    
    print(f"[SUCCESS] Created: {project_dir}")
    
    deploy(project_dir, project_name)
    
    print("\n" + "="*80)

if __name__ == "__main__":
    main()