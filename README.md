# 📚✨ Assignment Tracker

A **cute, responsive assignment tracker** that runs entirely in your browser and saves your data locally — no accounts, no backend, no setup stress 💖

Perfect for students who want a simple, aesthetic way to track assignments on **mobile or desktop**. 

For this project, go to: https://isabellarosez.github.io/assignment-tracker/

---

## 🌸 Features

✨ **Fully responsive** (mobile-first, desktop-friendly)  
💾 **Local storage** — data saves in your browser  
📝 **Add, edit, delete assignments**  
📊 **Visual charts**
- Completion donut
- Assignments per class bar chart  
📋 **Two views**
- Table view (great for desktop)
- Card view (perfect for mobile)  
📈 **Live summary stats**
- Total, Complete, In Progress, Not Started, Overdue  
🎨 **Soft pastel UI** with clean spacing & touch-friendly controls  

---

## 📱 Responsive Design

- **Phones:** stacked layout + card view by default
- **Tablets:** flexible grid
- **Desktop:** full dashboard layout with charts + table

SVG charts scale automatically with screen size ✨

---

## 🚀 Getting Started

### Option 1: Open locally (fastest)
1. Create a file called `index.html`
2. Paste the full HTML code into it
3. Open it in your browser

### Option 2: VS Code (Live Server)
1. Install the **Live Server** extension
2. Right-click `index.html`
3. Click **“Open with Live Server”**

That’s it 💫

---

## 🗂️ How Data Is Stored

Assignments are saved using **localStorage** in your browser:

```js
const STORAGE_KEY = "assignmentTracker_responsive_v1";
