import streamlit as st
import os

# ----------------------------------------------------
# STREAMLIT CONFIGURATION
# ----------------------------------------------------
st.set_page_config(
    page_title="Student Result Prediction Dashboard",
    page_icon="🎓",
    layout="wide"
)

# ----------------------------------------------------
# REMOVE DEFAULT STREAMLIT PADDINGS & HEADERS
# ----------------------------------------------------
hide_streamlit_style = """
    <style>
    #MainMenu {visibility: hidden;}
    footer {visibility: hidden;}
    header {visibility: hidden;}
    .block-container {
        padding-top: 0rem;
        padding-bottom: 0rem;
        padding-left: 0rem;
        padding-right: 0rem;
    }
    div[data-testid="stSidebarCollapseButton"] {
        display: none;
    }
    iframe {
        border: none !important;
        width: 100%;
        height: 100vh;
        overflow: hidden;
    }
    </style>
"""
st.markdown(hide_streamlit_style, unsafe_allow_html=True)

# ----------------------------------------------------
# INLINE AND SERVE THE GRAPHICAL DASHBOARD
# ----------------------------------------------------
try:
    # Read files
    with open("index.html", "r", encoding="utf-8") as f:
        html_content = f.read()
    with open("style.css", "r", encoding="utf-8") as f:
        css_content = f.read()
    with open("data.js", "r", encoding="utf-8") as f:
        data_js = f.read()
    with open("app.js", "r", encoding="utf-8") as f:
        app_js = f.read()

    # Compile the files inline for seamless iframe loading without CORS/relative path issues
    compiled_html = html_content.replace(
        '<link rel="stylesheet" href="style.css">', 
        f"<style>\n{css_content}\n</style>"
    )
    compiled_html = compiled_html.replace(
        '<script src="data.js"></script>', 
        f"<script>\n{data_js}\n</script>"
    )
    compiled_html = compiled_html.replace(
        '<script src="app.js"></script>', 
        f"<script>\n{app_js}\n</script>"
    )

    # Serve the compiled Single Page App in Streamlit
    st.components.v1.html(compiled_html, height=1000, scrolling=True)
except Exception as e:
    st.error(f"Failed to compile the upgraded dashboard components: {e}")