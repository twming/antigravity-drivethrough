---
description: how to deploy the application to GitHub Pages
---

To deploy your SonicBite Drive-Thru station to GitHub Pages, follow these steps:

### 1. Initialize Git and Commit
// turbo
1. Open your terminal in the project directory: `c:\Users\Admin\antigravity_project\exercise1`
2. Run the following commands:
   ```powershell
   git init
   git add .
   git commit -m "Initial commit of Drive-Thru Chatbot"
   ```

### 2. Create a GitHub Repository
1. Go to [GitHub](https://github.com/) and create a new repository (do not initialize with README or License).
2. Copy the **remote URL** (e.g., `https://github.com/your-username/your-repo-name.git`).

### 3. Connect and Push
// turbo
1. Run these commands in your terminal (replace `YOUR_URL` with your copied URL):
   ```powershell
   git remote add origin YOUR_URL
   git branch -M main
   git push -u origin main
   ```

### 4. Enable GitHub Pages
1. Go to your repository settings on GitHub.
2. Navigate to **Pages** in the left sidebar.
3. Under **Build and deployment**, ensure "Deploy from a branch" is selected.
4. Select the `main` branch and the `/ (root)` folder, then click **Save**.
5. Wait a few minutes, and your site will be live at `https://your-username.github.io/your-repo-name/`!
