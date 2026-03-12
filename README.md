# HRMS Lite - Frontend

A modern, high-performance web interface for the HRMS Lite application. Built with React and optimized for speed and visual excellence.

## ✨ Key Features
- **Modern Dashboard**: Real-time statistics for employee counts and attendance trends.
- **Employee Directory**: Manage personnel with dynamic department-wise filtering and search.
- **Attendance System**: User-friendly marking system with optimistic UI updates and real-time syncing.
- **Advanced Reports**: Comprehensive attendance summaries and date-range logs with **CSV Export**.
- **Dynamic Selection**: Automatically populates filters and forms based on existing personnel data.

## 🛠 Tech Stack
- **Framework**: [React](https://react.dev/) (with [Vite](https://vitejs.dev/))
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **State Management**: [Redux Toolkit](https://redux-toolkit.js.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Date Handling**: `date-fns`

## 💻 Local Setup

### 1. Prerequisite
Ensure you have **Node.js 18+** and **npm** installed.

### 2. Clone and Navigate
```powershell
cd frontend
```

### 3. Install Dependencies
```powershell
npm install
```

### 4. Set Environment Variables
Create a `.env` file in the `frontend` folder:
```text
VITE_API_URL=http://localhost:8000
```

### 5. Run Development Server
```powershell
npm run dev
```
The application will be available at `http://localhost:5173`.

## 🎨 Theme & UI
The project follows a "Vibrant & Premium" design philosophy using:
- Glassmorphism effects
- Modern typography (Inter/Sans)
- Subtle micro-animations
- Adaptive responsive layouts
