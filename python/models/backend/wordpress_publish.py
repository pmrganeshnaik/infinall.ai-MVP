# backend/wordpress_publish.py
"""
WordPress Publisher Module
Handles OAuth authentication and content publishing to WordPress.com
"""

from fastapi import HTTPException, Request
from typing import Optional, List, Dict, Any
import requests
from urllib.parse import urlencode
import secrets
import os
import logging
from datetime import datetime, timedelta
import threading

logger = logging.getLogger(__name__)

# --- CONFIGURATION ---
CLIENT_ID = os.environ.get("WORDPRESS_CLIENT_ID", "129121")
CLIENT_SECRET = os.environ.get("WORDPRESS_CLIENT_SECRET", "rk0Etd4R8ItyWrkfqe91DpGkOGaqLTYfg5nOn2oVsWZ6Ncno8ZO0VeBiChpthIHU")
REDIRECT_URI = os.environ.get("REDIRECT_URI", "http://localhost:8000/callback")

# WordPress API Endpoints
AUTHORIZATION_URL = "https://public-api.wordpress.com/oauth2/authorize"
TOKEN_URL = "https://public-api.wordpress.com/oauth2/token"
USER_SITES_API = "https://public-api.wordpress.com/rest/v1.1/me/sites"
POST_API_TEMPLATE = "https://public-api.wordpress.com/rest/v1.1/sites/{blog_id}/posts/new"
MEDIA_API_TEMPLATE = "https://public-api.wordpress.com/rest/v1.1/sites/{blog_id}/media/new"


# --- THREAD-SAFE STATE STORE ---
class StateStore:
    """Thread-safe OAuth state storage"""
    def _init_(self):
        self.states = {}
        self.lock = threading.Lock()
    
    def add(self, state: str) -> None:
        with self.lock:
            self.states[state] = datetime.now()
            logger.info(f"Added OAuth state: {state[:8]}...")
    
    def verify_and_remove(self, state: str) -> bool:
        with self.lock:
            if state in self.states:
                self.states.pop(state)
                logger.info(f"Verified and removed state: {state[:8]}...")
                return True
            logger.warning(f"Invalid state: {state[:8]}...")
            return False
    
    def cleanup_expired(self, max_age_minutes: int = 10) -> None:
        with self.lock:
            current_time = datetime.now()
            expired = [
                state for state, timestamp in self.states.items()
                if current_time - timestamp > timedelta(minutes=max_age_minutes)
            ]
            for state in expired:
                self.states.pop(state)
            if expired:
                logger.info(f"Cleaned up {len(expired)} expired OAuth states")


oauth_states = StateStore()


# --- HELPER FUNCTIONS ---

def get_session_data(request: Request) -> Dict[str, Any]:
    """Safely extract WordPress session data"""
    return {
        'access_token': request.session.get('wp_access_token'),
        'blog_id': request.session.get('wp_blog_id'),
        'user_sites': request.session.get('wp_user_sites', [])
    }


def is_wordpress_connected(request: Request) -> bool:
    """Check if user has connected WordPress account"""
    session_data = get_session_data(request)
    return bool(session_data['access_token'] and session_data['blog_id'])


# --- OAUTH FLOW FUNCTIONS ---

def get_authorization_url() -> str:
    """
    Generate WordPress OAuth authorization URL.
    Returns: Authorization URL string
    """
    oauth_states.cleanup_expired()
    
    state = secrets.token_urlsafe(32)
    oauth_states.add(state)
    
    params = {
        "client_id": CLIENT_ID,
        "redirect_uri": REDIRECT_URI,
        "response_type": "code",
        "scope": "posts media",
        "state": state
    }
    
    auth_url = f"{AUTHORIZATION_URL}?{urlencode(params)}"
    logger.info("Generated WordPress authorization URL")
    return auth_url


def handle_oauth_callback(
    request: Request,
    code: Optional[str] = None,
    state: Optional[str] = None,
    error: Optional[str] = None,
    error_description: Optional[str] = None
) -> Dict[str, Any]:
    """
    Handle OAuth callback from WordPress.
    
    Returns: Dict with status and message
    Raises: HTTPException on error
    """
    
    # Handle OAuth errors
    if error:
        logger.error(f"OAuth error: {error} - {error_description}")
        raise HTTPException(
            status_code=403,
            detail=f"WordPress authorization failed: {error_description or error}"
        )
    
    # Verify state
    if not state or not oauth_states.verify_and_remove(state):
        logger.warning(f"State verification failed")
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired state. Please try connecting again."
        )
    
    # Verify code
    if not code:
        logger.error("No authorization code received")
        raise HTTPException(
            status_code=400,
            detail="No authorization code received from WordPress"
        )

    # Exchange code for token
    token_payload = {
        "client_id": CLIENT_ID,
        "client_secret": CLIENT_SECRET,
        "redirect_uri": REDIRECT_URI,
        "grant_type": "authorization_code",
        "code": code
    }
    
    try:
        response = requests.post(TOKEN_URL, data=token_payload, timeout=10)
        response.raise_for_status()
        token_data = response.json()
    except requests.exceptions.RequestException as e:
        logger.error(f"Token exchange failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to get access token from WordPress"
        )
    
    access_token = token_data.get("access_token")
    blog_id = token_data.get("blog_id")
    
    if not access_token:
        logger.error("No access token in response")
        raise HTTPException(
            status_code=500,
            detail="Invalid token response from WordPress"
        )
    
    # Store in session with 'wp_' prefix to avoid conflicts
    request.session['wp_access_token'] = access_token
    
    # Fetch user's sites
    try:
        headers = {"Authorization": f"Bearer {access_token}"}
        sites_response = requests.get(USER_SITES_API, headers=headers, timeout=10)
        sites_response.raise_for_status()
        sites_data = sites_response.json()
        
        user_sites = sites_data.get("sites", [])
        request.session['wp_user_sites'] = [
            {"ID": site["ID"], "name": site["name"], "URL": site["URL"]}
            for site in user_sites
        ]
        
        # Select blog
        if blog_id:
            request.session['wp_blog_id'] = str(blog_id)
        elif user_sites:
            request.session['wp_blog_id'] = str(user_sites[0]["ID"])
        else:
            logger.warning("No sites found for user")
            request.session['wp_blog_id'] = None
            
    except Exception as e:
        logger.error(f"Error fetching sites: {e}")
        request.session['wp_user_sites'] = []
        request.session['wp_blog_id'] = str(blog_id) if blog_id else None
    
    logger.info("WordPress OAuth callback handled successfully")
    return {
        "status": "success",
        "message": "WordPress connected successfully",
        "blog_id": request.session.get('wp_blog_id'),
        "sites_count": len(request.session.get('wp_user_sites', []))
    }


def disconnect_wordpress(request: Request) -> Dict[str, str]:
    """Clear WordPress session data"""
    request.session.pop('wp_access_token', None)
    request.session.pop('wp_blog_id', None)
    request.session.pop('wp_user_sites', None)
    logger.info("WordPress disconnected")
    return {"status": "success", "message": "WordPress disconnected"}


# --- CONTENT PUBLISHING FUNCTIONS ---

def upload_image_to_wordpress(
    request: Request,
    image_path: str
) -> Optional[Dict[str, Any]]:
    """
    Upload a single image to WordPress media library.
    
    Args:
        request: FastAPI Request object (for session)
        image_path: Local file path to image
    
    Returns: Dict with URL, ID, and title or None on failure
    """
    session_data = get_session_data(request)
    access_token = session_data['access_token']
    blog_id = session_data['blog_id']
    
    if not access_token or not blog_id:
        logger.error("WordPress not connected")
        return None
    
    if not os.path.exists(image_path):
        logger.error(f"Image file not found: {image_path}")
        return None
    
    media_endpoint = MEDIA_API_TEMPLATE.format(blog_id=blog_id)
    headers = {"Authorization": f"Bearer {access_token}"}
    
    try:
        with open(image_path, 'rb') as f:
            filename = os.path.basename(image_path)
            files = {
                'media[]': (filename, f, 'image/png')
            }
            
            response = requests.post(
                media_endpoint,
                headers=headers,
                files=files,
                timeout=30
            )
            
            if response.status_code == 200:
                media_data = response.json()
                if 'media' in media_data and media_data['media']:
                    uploaded = media_data['media'][0]
                    logger.info(f"Image uploaded: {filename}")
                    return {
                        'URL': uploaded.get('URL'),
                        'ID': uploaded.get('ID'),
                        'title': uploaded.get('title'),
                        'filename': filename
                    }
            else:
                logger.error(f"Image upload failed: {response.status_code}")
                return None
                
    except Exception as e:
        logger.error(f"Error uploading image: {e}")
        return None


def publish_blog_to_wordpress(
    request: Request,
    title: str,
    content: str,
    featured_image_path: Optional[str] = None
) -> Dict[str, Any]:
    """
    Publish a blog post to WordPress.
    
    Args:
        request: FastAPI Request object
        title: Blog post title
        content: Blog post content (HTML or plain text)
        featured_image_path: Optional path to featured image
    
    Returns: Dict with success status, post_url, and post_id
    """
    session_data = get_session_data(request)
    access_token = session_data['access_token']
    blog_id = session_data['blog_id']
    
    if not access_token or not blog_id:
        raise HTTPException(
            status_code=401,
            detail="WordPress not connected. Please connect your WordPress account first."
        )
    
    # Upload featured image if provided
    featured_image_id = None
    if featured_image_path and os.path.exists(featured_image_path):
        logger.info(f"Uploading featured image: {featured_image_path}")
        image_data = upload_image_to_wordpress(request, featured_image_path)
        if image_data:
            featured_image_id = image_data['ID']
    
    # Publish blog post
    post_endpoint = POST_API_TEMPLATE.format(blog_id=blog_id)
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "title": title,
        "content": content,
        "status": "publish"
    }
    
    if featured_image_id:
        payload["featured_image"] = str(featured_image_id)
    
    try:
        response = requests.post(
            post_endpoint,
            headers=headers,
            json=payload,
            timeout=30
        )
        
        if response.status_code == 200:
            post_data = response.json()
            logger.info(f"Blog published successfully: {post_data.get('ID')}")
            return {
                "success": True,
                "message": "Blog post published successfully",
                "post_url": post_data.get('URL'),
                "post_id": post_data.get('ID')
            }
        else:
            error_data = response.json()
            logger.error(f"Blog publish failed: {error_data}")
            raise HTTPException(
                status_code=response.status_code,
                detail=error_data.get('message', 'Failed to publish blog post')
            )
            
    except requests.exceptions.RequestException as e:
        logger.error(f"Network error publishing blog: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Network error: {str(e)}"
        )


def publish_images_to_wordpress(
    request: Request,
    image_paths: List[str],
    post_title: Optional[str] = None
) -> Dict[str, Any]:
    """
    Publish multiple images as a WordPress post.
    
    Args:
        request: FastAPI Request object
        image_paths: List of local image file paths
        post_title: Optional title for the post
    
    Returns: Dict with success status, post_url, post_id, and uploaded images
    """
    session_data = get_session_data(request)
    access_token = session_data['access_token']
    blog_id = session_data['blog_id']
    
    if not access_token or not blog_id:
        raise HTTPException(
            status_code=401,
            detail="WordPress not connected"
        )
    
    # Upload all images
    uploaded_images = []
    for image_path in image_paths:
        if os.path.exists(image_path):
            image_data = upload_image_to_wordpress(request, image_path)
            if image_data:
                uploaded_images.append(image_data)
    
    if not uploaded_images:
        raise HTTPException(
            status_code=400,
            detail="No images were successfully uploaded"
        )
    
    # Create HTML content with images
    image_html = ""
    for img in uploaded_images:
        image_html += (
            f'<img src="{img["URL"]}" '
            f'alt="{img.get("title", "")}" '
            f'style="max-width: 100%; height: auto; display: block; margin: 10px 0;" />'
        )
    
    # Generate title if not provided
    if not post_title:
        post_title = f"Images - {datetime.now().strftime('%Y-%m-%d %H:%M')}"
    
    # Publish post
    post_endpoint = POST_API_TEMPLATE.format(blog_id=blog_id)
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "title": post_title,
        "content": image_html,
        "status": "publish"
    }
    
    try:
        response = requests.post(
            post_endpoint,
            headers=headers,
            json=payload,
            timeout=30
        )
        
        if response.status_code == 200:
            post_data = response.json()
            logger.info(f"Images published: {len(uploaded_images)} images")
            return {
                "success": True,
                "message": f"Successfully published {len(uploaded_images)} image(s)",
                "post_url": post_data.get('URL'),
                "post_id": post_data.get('ID'),
                "images": uploaded_images
            }
        else:
            error_data = response.json()
            logger.error(f"Image post publish failed: {error_data}")
            raise HTTPException(
                status_code=response.status_code,
                detail=error_data.get('message', 'Failed to publish images')
            )
            
    except requests.exceptions.RequestException as e:
        logger.error(f"Network error publishing images: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Network error: {str(e)}"
        )