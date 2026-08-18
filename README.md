# Accessorial Cost Email Generator

A client-side, zero-dependency web application designed for logistics teams to quickly convert accessorial cost billing CSV datasets into Outlook-ready, rich-text formatted email billing approval requests.

---

## 🌟 Key Features

1. **Frontend-Only Architecture (GitHub Pages Ready)**:
   - 100% client-side HTML, CSS, and JS execution.
   - Zero backend server dependencies or database setup.
   - Fully secure & privacy-focused (CSV data remains inside your browser).

2. **Smart CSV Parsing Engine with Container Inheritance**:
   - Handles complex multi-row container records.
   - Container-level metadata (Chassis, Storage, Waiting time, Detention, Tolls, Total Charges, Total CBM, Vessel Arrival, Appointment Dates) is declared once and automatically inherited by child House Bill (HBL) / Shipper rows.

3. **One-Click Outlook Rich-Text Clipboard Copying**:
   - Uses `ClipboardItem` with `text/html` and `text/plain` MIME types.
   - Clicking **"Copy for Outlook"** lets you paste (`Ctrl+V`) directly into Microsoft Outlook (Desktop or Web) with table borders, padding, fonts, and highlighted totals intact.

4. **Configurable Wording & Free-Time Settings**:
   - Easily customize free-time allowances (Chassis, Storage, Waiting Time).
   - Customize Email Subject format and Salutations.

5. **Instant Testing with Preloaded Sample Dataset**:
   - Built-in `Load Sample Data` button populates the application instantly using your provided CSV dataset.

---

## 🚀 How to Deploy on GitHub Pages

1. **Create / Push to a GitHub Repository**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of Accessorial Email Generator"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/accessorial-email-generator.git
   git push -u origin main
   ```

2. **Enable GitHub Pages**:
   - Go to your repository on GitHub.
   - Click **Settings** > **Pages** (under Code and automation).
   - Under **Build and deployment** > **Source**, select `Deploy from a branch`.
   - Under **Branch**, select `main` (or `master`) and `/ (root)`, then click **Save**.
   - Your web app will be published live at `https://YOUR_USERNAME.github.io/accessorial-email-generator/`.

---

## 📁 File Structure

```text
├── index.html       # Main HTML5 Dashboard UI
├── styles.css       # Responsive CSS & Theme Styles
├── app.js           # CSV Processing, Inheritance Engine & Clipboard Logic
├── sample_data.csv  # Preloaded Sample Accessorial CSV Dataset
└── README.md        # Documentation & Deployment Instructions
```

---

## 💻 Local Usage

Simply open `index.html` in any modern web browser (Chrome, Edge, Firefox, Safari) or run a simple local web server:

```bash
# Using Python 3
python -m http.server 8000
```
Then navigate to `http://localhost:8000` in your web browser.
