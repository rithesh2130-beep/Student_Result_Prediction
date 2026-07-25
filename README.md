# Student Result Prediction Dashboard

An interactive, high-fidelity, and modern machine learning web dashboard for predicting student academic outcomes. Rebuilt with a premium **glassmorphism dark-slate theme**, real-time visualizations, client-side ML evaluations, and a resilient database synchronization engine.

---

## 🚀 Key Features

### 1. Zero-Latency Predictor Hub
- **Instant Predictions**: Classifies results (`PASS` or `FAIL`) and updates passing probability as range sliders are adjusted, using client-side mathematical forecasting.
- **Visual Feedback**:
  - Translucent result banner with pulse-glow highlights (emerald green for pass, ruby red for fail).
  - A dynamic vector-sharp **Circular Gauge Chart** reflecting passing percentage.
  - Academic performance rating stars (Excellent, Very Good, Average, Needs Improvement) and dynamic suggestion lists.

### 2. Data Insights & Interactive Charts
- **Live Position Scatter Plot**: Renders historic student cases using **Chart.js**. The **current student parameters are highlighted in real-time as a golden star** shifting coordinates dynamically.
- **Histogram Distribution**: Visualizes frequency bars for study hours in the dataset.
- **Results Breakdown**: A doughnut chart representing pass vs. fail ratios.

### 3. Tabular Dataset Explorer
- Serves the 500 historic student records with multi-column sorting, text-query searching, and client-side pagination.

### 4. Interactive AI Internals explainer
- Shows mathematical equations, scaler values ($\mu$, $\sigma$), baseline intercepts, and sorted feature coefficient charts.

### 5. Resilient Data Addition & Synchronization
- **New Student Modal**: Submit form fields with manual outcome selections or auto-predict options.
- **Dual-Layer Persistence**:
  - **Server-Mode**: Submitting posts to `/add_student` on `server.py`, which appends data to `dataset.csv` and compiles `data.js`.
  - **Static Fallback**: If the server is offline (e.g. deployed on Netlify or double-clicked via `file://`), it writes data to the browser's `localStorage` and alerts the user with a warning toast.

---

## 🛠️ System Architecture & Files

```
├── dataset.csv          # Raw historical database (500 records)
├── train_model.py       # Python script to train Logistic Regression
├── model.pkl            # Scikit-Learn trained binary weights
├── scaler.pkl           # Scikit-Learn fitted standardizer
├── data.js              # Compiled static database array
├── index.html           # Structure of the dashboard UI (LOC: 118)
├── style.css            # Compressed glassmorphic design token stylesheet (LOC: 126)
├── app.js               # Compact ML maths, charting, and sync logic (LOC: 220)
├── server.py            # Custom HTTP API server with browser launcher
├── app.py               # Streamlit full-screen bridge compiler
└── README.md            # Comprehensive documentation
```

---

## 📦 Mathematics & Model Configuration

Predictions are evaluated on the standardized inputs:
$$z = \frac{x - \mu}{\sigma}$$
$$\text{logit} = \theta_0 + \sum_{i=1}^{5} \theta_i z_i$$
$$P(\text{Pass}) = \frac{1}{1 + e^{-\text{logit}}}$$

### Logistic Regression Coefficients
- **Baseline Intercept ($\theta_0$)**: `+6.09718479`
- **Feature Weights ($\theta$)**:
  1. Study Hours: `+4.0814855`
  2. Previous Marks: `+2.53920317`
  3. Assignments Done: `+1.68898309`
  4. Attendance %: `+0.84182605`
  5. Sleep Hours: `+0.61853934`

### Standardizer Scaler Constants ($\mu$, $\sigma$)
| Feature Column | Mean ($\mu$) | Scale Standard Dev ($\sigma$) |
| :--- | :---: | :---: |
| Study Hours | `6.4100` | `3.6010` |
| Attendance % | `70.7500` | `17.3647` |
| Previous Marks | `63.7525` | `19.8089` |
| Assignments Done | `4.9175` | `3.1892` |
| Sleep Hours | `7.0375` | `1.9852` |

---

## 💻 Running & Deploying

### Option 1: Standalone Web Server (Recommended)
Launches the custom HTTP backend on port 8000. Features server-side dataset writing to `dataset.csv`.
```bash
python server.py
```

### Option 2: Streamlit Application
Compiles the HTML, CSS, and JS components dynamically and wraps them inside an optimized Streamlit view.
```bash
streamlit run app.py
```

### Option 3: Netlify Static Deployment
Since the app features client-side prediction and localStorage fallbacks, it can be hosted on Netlify as a static site:
- **Build Command**: *Leave blank*
- **Publish Directory**: *Leave blank* or `.`
- **Branch**: `main`
- **Base directory**: *Leave blank*
