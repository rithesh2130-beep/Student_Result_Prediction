# Student Result Prediction Dashboard

A fully interactive, premium web dashboard upgraded with creative modern graphics, smooth glassmorphism effects, live ML prediction updates, and rich data insights.

## Features
- **Instant Predictions**: Results update in real-time as sliders are dragged (100% client-side calculation using ported Logistic Regression coefficients).
- **Interactive Visualizations**:
  - Live Gauge Chart showing passing probability.
  - Interactive Scatter Plot showing historic pass/fail cases with a **real-time marker representing the current student**.
  - Dynamic Histogram for study hours.
  - Overall Pass/Fail ratio donut chart.
- **Dataset Explorer**: Paginated, sortable, and searchable grid showing the 500-record training dataset.
- **Model Explainability**: Visual bar charts explaining feature importance coefficients and normalizing scaler metrics.

## Running Options

You can run this application using either of the following methods:

### Option 1: Native Web Server (Recommended)
This starts a clean local HTTP server and automatically opens the dashboard in your default browser.
```bash
python server.py
```
*Note: This runs completely independently of Streamlit and loads instantly with clean browser navigation.*

### Option 2: Streamlit Dashboard
If you want to maintain the Streamlit dashboard structure, run:
```bash
streamlit run app.py
```
*Note: The Streamlit app will load our new graphical dashboard inside a full-screen optimized iframe.*

## Mathematical Details
The prediction is evaluated using the following logistic regression parameters:
- **Intercept**: `6.09718479`
- **Feature Coefficients**:
  - Study Hours: `4.0814855`
  - Attendance %: `0.84182605`
  - Previous Marks: `2.53920317`
  - Assignments Done: `1.68898309`
  - Sleep Hours: `0.61853934`
