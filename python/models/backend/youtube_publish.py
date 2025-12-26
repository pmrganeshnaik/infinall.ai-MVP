# backend/youtube_publish.py
"""
YouTube OAuth and Video Upload Integration
Similar structure to wordpress_publish.py
"""

from fastapi import Request, HTTPException
from starlette.responses import RedirectResponse
import os
import tempfile
from typing import Optional, Dict, Any

# Allow HTTP for local development
os.environ['OAUTHLIB_INSECURE_TRANSPORT'] = '1'

# Google OAuth and YouTube API imports
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
from googleapiclient.errors import HttpError

# --- CONFIGURATION ---
G_CLIENT_ID = "790224846908-i3bp40n7ddfbq403pubt1v7o95s4pibo.apps.googleusercontent.com"
G_CLIENT_SECRET = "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"
G_REDIRECT_URI = "http://localhost:8000/youtube/callback"  # Match your main.py route

# YouTube OAuth Scope
YOUTUBE_SCOPE = ["https://www.googleapis.com/auth/youtube.upload"]

# Google OAuth Client Config
CLIENT_CONFIG = {
    "web": {
        "client_id": G_CLIENT_ID,
        "client_secret": G_CLIENT_SECRET,
        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
        "token_uri": "https://oauth2.googleapis.com/token",
        "redirect_uris": [G_REDIRECT_URI],
        "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs"
    }
}


# ==================== HELPER FUNCTIONS ====================

def get_youtube_service(token_data: Dict) -> Optional[Any]:
    """Rebuild authorized YouTube service from stored credentials."""
    try:
        creds = Credentials(
            token=token_data['token'],
            refresh_token=token_data.get('refresh_token'),
            token_uri=token_data['token_uri'],
            client_id=token_data['client_id'],
            client_secret=token_data['client_secret'],
            scopes=token_data['scopes']
        )
        
        # Refresh token if expired
        if creds.expired and creds.refresh_token:
            from google.auth.transport.requests import Request as GoogleRequest
            creds.refresh(GoogleRequest())
            token_data['token'] = creds.token
        
        return build('youtube', 'v3', credentials=creds)
    except Exception as e:
        print(f"❌ Failed to build YouTube service: {e}")
        return None


# ==================== OAUTH FUNCTIONS ====================

def get_youtube_authorization_url(request: Request) -> str:
    """Generate YouTube OAuth authorization URL"""
    flow = Flow.from_client_config(
        client_config=CLIENT_CONFIG,
        scopes=YOUTUBE_SCOPE
    )
    flow.redirect_uri = G_REDIRECT_URI
    
    authorization_url, state = flow.authorization_url(
        access_type='offline',
        include_granted_scopes='true',
        prompt='consent'
    )
    
    request.session['google_oauth_state'] = state
    print("\n🔗 YouTube OAuth: Redirecting to Google...")
    return authorization_url


def handle_youtube_oauth_callback(
    request: Request,
    state: Optional[str] = None,
    code: Optional[str] = None,
    error: Optional[str] = None
) -> Dict[str, Any]:
    """Handle YouTube OAuth callback and store credentials"""
    
    if error:
        raise HTTPException(
            status_code=403,
            detail=f"YouTube authorization failed: {error}"
        )
    
    # Verify state for CSRF protection
    stored_state = request.session.get('google_oauth_state')
    if not stored_state or state != stored_state:
        raise HTTPException(
            status_code=400,
            detail="State mismatch - possible CSRF attack"
        )
    
    # Exchange code for token
    flow = Flow.from_client_config(
        client_config=CLIENT_CONFIG,
        scopes=YOUTUBE_SCOPE,
        state=state
    )
    flow.redirect_uri = G_REDIRECT_URI
    
    try:
        flow.fetch_token(authorization_response=str(request.url))
        creds = flow.credentials
        
        # Store credentials in session
        request.session['youtube_token'] = {
            'token': creds.token,
            'refresh_token': creds.refresh_token,
            'token_uri': creds.token_uri,
            'client_id': creds.client_id,
            'client_secret': creds.client_secret,
            'scopes': creds.scopes
        }
        
        request.session.pop('google_oauth_state', None)
        
        print("✅ Successfully connected to YouTube!")
        
        return {
            "success": True,
            "message": "Connected to YouTube successfully"
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Token exchange failed: {str(e)}"
        )


def disconnect_youtube(request: Request) -> Dict[str, Any]:
    """Disconnect YouTube account"""
    request.session.pop('youtube_token', None)
    print("🔌 Disconnected from YouTube")
    return {
        "success": True,
        "message": "Disconnected from YouTube"
    }


def is_youtube_connected(request: Request) -> bool:
    """Check if YouTube is connected"""
    return 'youtube_token' in request.session


def get_youtube_session_data(request: Request) -> Dict[str, Any]:
    """Get YouTube session data"""
    token_data = request.session.get('youtube_token')
    return {
        'has_token': token_data is not None,
        'token_data': token_data
    }


# ==================== VIDEO UPLOAD FUNCTION ====================

def publish_video_to_youtube(
    request: Request,
    video_file_path: str,
    title: str,
    description: str = "",
    privacy: str = "unlisted"
) -> Dict[str, Any]:
    """
    Upload a video to YouTube
    
    Args:
        request: FastAPI Request object (for session)
        video_file_path: Local path to video file
        title: Video title
        description: Video description (optional)
        privacy: 'public', 'unlisted', or 'private' (default: unlisted)
    
    Returns:
        Dict with upload result including video_id and video_url
    """
    
    # Check if user is connected
    token_data = request.session.get('youtube_token')
    if not token_data:
        raise HTTPException(
            status_code=401,
            detail="Not connected to YouTube. Please connect first."
        )
    
    # Build YouTube service
    youtube = get_youtube_service(token_data)
    if not youtube:
        raise HTTPException(
            status_code=401,
            detail="Failed to authenticate with YouTube. Please reconnect."
        )
    
    # Validate privacy setting
    valid_privacy = ['public', 'unlisted', 'private']
    if privacy not in valid_privacy:
        privacy = 'unlisted'
    
    # Check if file exists
    if not os.path.exists(video_file_path):
        raise HTTPException(
            status_code=404,
            detail=f"Video file not found: {video_file_path}"
        )
    
    try:
        print(f"\n📤 Uploading to YouTube: {os.path.basename(video_file_path)}")
        print(f"   Title: {title}")
        print(f"   Privacy: {privacy}")
        
        # Prepare video metadata
        video_metadata = {
            'snippet': {
                'title': title,
                'description': description,
                'categoryId': '22'  # People & Blogs category
            },
            'status': {
                'privacyStatus': privacy
            }
        }
        
        # Upload video using resumable upload
        media = MediaFileUpload(
            video_file_path,
            mimetype='video/mp4',
            resumable=True,
            chunksize=1024 * 1024  # 1MB chunks
        )
        
        upload_request = youtube.videos().insert(
            part="snippet,status",
            body=video_metadata,
            media_body=media
        )
        
        # Execute upload with progress tracking
        response = None
        while response is None:
            status, response = upload_request.next_chunk()
            if status:
                progress = int(status.progress() * 100)
                print(f"   Upload progress: {progress}%")
        
        # Get video details
        video_id = response.get('id')
        video_url = f"https://www.youtube.com/watch?v={video_id}"
        
        print(f"✅ Video uploaded to YouTube!")
        print(f"   Video URL: {video_url}\n")
        
        return {
            "success": True,
            "message": "Video uploaded successfully to YouTube",
            "video_id": video_id,
            "video_url": video_url,
            "title": title,
            "privacy": privacy
        }
        
    except HttpError as e:
        error_content = e.content.decode() if e.content else "Unknown error"
        print(f"\n❌ YouTube API Error: {error_content}\n")
        
        # Provide helpful message for common errors
        error_message = f"YouTube API Error: {e.resp.status}"
        user_message = error_content
        
        if "youtubeSignupRequired" in error_content:
            error_message = "YouTube Channel Required"
            user_message = "This Google account doesn't have a YouTube channel. Please create one first at https://www.youtube.com"
        elif e.resp.status == 403:
            if "quotaExceeded" in error_content:
                error_message = "YouTube API Quota Exceeded"
                user_message = "Daily upload quota exceeded. Please try again tomorrow."
        
        raise HTTPException(
            status_code=e.resp.status,
            detail=f"{error_message}: {user_message}"
        )
        
    except Exception as e:
        print(f"❌ YouTube upload failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Upload failed: {str(e)}"
        )

def sanitize_youtube_title(title: str, max_length: int = 100) -> str:
    """Sanitize title for YouTube (max 100 chars, no special chars)"""
    # Remove multiple spaces and special chars
    clean_title = ' '.join(title.split())
    # Truncate to max length
    if len(clean_title) > max_length:
        clean_title = clean_title[:max_length].rsplit(' ', 1)[0]  # Cut at last space
    return clean_title.strip() or "Generated Video"

# ==================== CHANNEL VERIFICATION ====================

def verify_youtube_channel(request: Request) -> Dict[str, Any]:
    """Verify if the connected user has a YouTube channel"""
    token_data = request.session.get('youtube_token')
    if not token_data:
        raise HTTPException(
            status_code=401,
            detail="Not connected to YouTube. Please connect first."
        )
    
    youtube = get_youtube_service(token_data)
    if not youtube:
        raise HTTPException(
            status_code=401,
            detail="Failed to authenticate with YouTube."
        )
    
    try:
        response = youtube.channels().list(
            part="snippet,contentDetails,statistics",
            mine=True
        ).execute()
        
        if response.get('items'):
            channel = response['items'][0]
            return {
                "success": True,
                "has_channel": True,
                "channel_name": channel['snippet']['title'],
                "channel_id": channel['id'],
                "subscriber_count": channel['statistics'].get('subscriberCount', '0')
            }
        else:
            return {
                "success": False,
                "has_channel": False,
                "message": "No YouTube channel found. Please create one at https://www.youtube.com"
            }
    
    except HttpError as e:
        error_content = e.content.decode() if e.content else "Unknown error"
        raise HTTPException(
            status_code=e.resp.status,
            detail=f"Failed to verify channel: {error_content}"
        )