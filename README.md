# FestPass — College Tech Fest Registration Calculator

A responsive, single-page web application built with vanilla HTML, CSS, and JavaScript to calculate registration and accommodation fees for a college tech fest.

🔗 **Live Website:** [Add your live website link here]

---

## 📋 Overview

**FestPass** calculates team registration costs in real time as inputs change. It features strict input validation, automatic discount application, Indian Rupee (`₹`) currency formatting, and one-click summary copying.

### ✨ Key Features
* **Real-Time Calculation:** Updates totals immediately on every keystroke or toggle change without needing a submit button.
* **Smart Discounts:** Automatically applies group discounts, early bird discounts, or combined discounts on event fees.
* **Strict Input Validation:** Displays clear, inline error messages for empty fields, whitespace-only names, decimal values, or out-of-range numbers, hiding results until all inputs are valid.
* **Responsive Layout:** Uses a two-column layout (inputs on the left, summary on the right) on laptops/desktops and stacks cleanly into a single column on mobile screens.
* **Quick Actions:** Includes large, touch-friendly **Copy Summary** and **Reset** buttons.

---

## 🧮 Pricing & Discount Rules

* **Event Fee:** `₹150 × Team Size × Number of Events`
* **Discounts (applied to Event Fee only):**
  * **Group Discount:** `10%` off for teams with **3 or more** members.
  * **Early Bird Discount:** `5%` off if Early Bird registration is selected.
  * **Combined Discount:** `15%` off when both conditions apply.
* **Accommodation Cost:** `₹300 × Team Size × Nights of Stay`
* **Total Payable:** `Event Fee − Discount + Stay Cost`
* **Per Person Cost:** `Total Payable ÷ Team Size`

### Example Calculation
* **Inputs:** Team Size = `3`, Events = `2`, Nights = `1`, Early Bird = `No`
* **Event Fee:** `150 × 3 × 2 = ₹900.00`
* **Discount (10% group):** `₹90.00`
* **Stay Cost:** `300 × 3 × 1 = ₹900.00`
* **Total Payable:** `₹1,710.00`
* **Per Person:** `₹570.00`

---

## 📂 Project Structure

Before pushing to GitHub, replace `[your ID here]` with your actual student/project ID in both the filenames and the `<link>` / `<script>` tags inside your HTML file:

```text
├── [your ID here]_index.html   # Main HTML structure and form inputs
├── [your ID here]_style.css    # Responsive styling and layout
├── [your ID here]_script.js    # Validation, math logic, and copy/reset handlers
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started

### Run Locally
1. Clone this repository:
   ```bash
   git clone https://github.com
   ```
2. Navigate to the project folder:
   ```bash
   cd your-repo-name
   ```
3. Open `[your ID here]_index.html` in any modern web browser.

### Initialize a New Git Repository
If you are uploading this project from scratch:
```bash
git init
git add .
git commit -m "Initial commit: Add FestPass calculator"
git branch -M main
git remote add origin https://github.com
git push -u origin main
```

---

## 🛠️ Tech Stack
* **HTML5** (Semantic markup)
* **CSS3** (Flexbox / Grid responsive design)
* **JavaScript (ES6+)** (DOM manipulation, `Intl.NumberFormat` currency formatting, Clipboard API)
