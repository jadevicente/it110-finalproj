# 🚀 SpaceX Launch Tracker

## Project Overview

**SpaceX Launch Tracker** is a modern, full-stack web application that transforms space launch data into a personalized journey experience. Built as a final project for IT110 - Web Systems and Technologies, this application allows users to track SpaceX missions, engage with the space community, and never miss a moment of humanity's greatest adventure.

### Narrative Theme: "Your Space Journey"

The application tells a compelling story:
1. **Discovery** → Users land and witness the wonder of upcoming launches
2. **Engagement** → Users create accounts to join the community
3. **Personalization** → Users build their custom launch tracker
4. **Community** → Users contribute through comments and interactions
5. **Legacy** → Tracked launches and activities create each user's unique "space journey timeline"

---

## ✨ Key Features

### 🌐 Public Features (No Authentication Required)
- **Homepage with Live Stats**
  - Dynamic countdown to next launch
  - Community statistics (total members, tracked missions)
  - Featured upcoming launches carousel
  
- **Browse Launches**
  - View upcoming SpaceX launches
  - Explore past mission history
  - Filter by status (successful, failed, upcoming)
  
- **Launch Details**
  - Comprehensive mission information
  - Countdown timers for upcoming launches
  - Mission patch images and rocket details
  - Launch location and date information

### 🔐 Authenticated Features (Login Required)

#### CRUD Operations
1. **Favorites System (Create, Read, Delete)**
   - Track missions you're interested in
   - View all tracked launches in "My Journey" page
   - Remove launches from tracking list
   - One-click favorite/unfavorite functionality

2. **Comments System (Create, Read, Update, Delete)**
   - Post comments on launch pages
   - Edit your own comments
   - Delete your comments
   - View community discussions

3. **User Dashboard - "My Journey"**
   - Personal statistics (launches tracked, comments posted)
   - Timeline of tracked missions
   - Quick access to favorited launches

### 🎨 Design Features
- **Modern Aesthetic**
  - Space-themed gradient backgrounds
  - Glassmorphism design elements
  - Smooth hover effects and transitions
  
- **Fully Responsive**
  - Mobile-first design
  - Optimized for tablets and desktops
  - Adaptive navigation menu

- **Interactive Elements**
  - Real-time countdown timers
  - Dynamic loading states
  - Success/error notifications
  - Animated cards and transitions

---

## 🛠️ Tech Stack

### Backend
- **Framework**: Laravel 11.x (PHP 8.2+)
- **Database**: MySQL 8.0+
- **Authentication**: Laravel Breeze
- **API Client**: Laravel HTTP Client with Guzzle
- **Caching**: File-based caching for API responses

### Frontend
- **Framework**: React 18.x
- **Bridge**: Inertia.js 1.0
- **Styling**: Tailwind CSS 3.x
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Build Tool**: Vite

### External API
- **SpaceX API v5**
  - Base URL: `https://api.spacexdata.com/v5`
  - No authentication required
  - Real-time launch data
  - Comprehensive mission details
  - Historical launch records

### Development Tools
- **Version Control**: Git & GitHub
- **Package Managers**: Composer (PHP), NPM (Node.js)
- **Development Server**: Laravel Artisan & Vite

---

## 📊 Database Schema

### Tables

#### `users`
- User authentication and profile information
- Fields: id, name, email, password, timestamps

#### `favorites`
- User's tracked launches
- Fields: id, user_id, launch_api_id, launch_name, launch_date, rocket_name, image_url, mission_patch, launchpad, timestamps
- Relationships: Belongs to User

#### `comments`
- User comments on launches
- Fields: id, user_id, launch_api_id, content, timestamps
- Relationships: Belongs to User

---

## 👥 Team Structure & Responsibilities

### 4-Member Team Roles

#### 1️⃣ **Backend Lead + API Integration**
**Name**: _[Member 1 Name]_

**Responsibilities:**
- Set up Laravel project structure
- Configure database and create migrations
- Develop SpaceX API Service with caching
- Implement authentication system (Laravel Breeze)
- Create backend controllers (Launch, Favorite, Comment)
- Handle API error handling and rate limiting
- Write backend unit tests
- Manage environment configuration

**Key Deliverables:**
- `app/Services/SpaceXApiService.php`
- `app/Http/Controllers/*`
- `app/Models/*`
- `database/migrations/*`
- API integration documentation

---

#### 2️⃣ **Frontend Lead + React Components**
**Name**: _[Member 2 Name]_

**Responsibilities:**
- Set up React with Inertia.js
- Create reusable UI components
- Build page components (Home, Launches, Detail)
- Implement form handling and validations
- Connect frontend to backend via Inertia
- Handle state management
- Implement loading states and error handling
- Ensure component reusability

**Key Deliverables:**
- `resources/js/Components/*`
- `resources/js/Pages/*`
- `resources/js/Layouts/AppLayout.jsx`
- Component documentation

---

#### 3️⃣ **UI/UX Designer + Styling Lead**
**Name**: _[Member 3 Name]_

**Responsibilities:**
- Design overall visual narrative and theme
- Configure Tailwind CSS customization
- Implement responsive design (mobile, tablet, desktop)
- Create consistent design system
- Design hover effects and transitions
- Optimize user experience flows
- Ensure accessibility standards
- Create loading animations

**Key Deliverables:**
- `tailwind.config.js`
- Design mockups/wireframes
- Style guide documentation
- Responsive design testing report

---

#### 4️⃣ **Project Lead + Quality Assurance**
**Name**: _[Member 4 Name]_

**Responsibilities:**
- Coordinate team tasks and deadlines
- Manage Git repository and branching strategy
- Integrate frontend and backend features
- Test all CRUD operations
- Conduct cross-browser testing
- Perform responsive design testing
- Write comprehensive documentation
- Prepare deployment guide
- Create presentation materials

**Key Deliverables:**
- Git repository setup and management
- README.md and documentation
- Testing reports
- Deployment guide
- Final presentation slides

---

## 🚀 Installation & Setup Guide

### Prerequisites

Ensure you have the following installed:
- **PHP** 8.2 or higher
- **Composer** 2.x
- **Node.js** 18.x or higher
- **NPM** or **Yarn**
- **MySQL** 8.0 or higher
- **Git**

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-team/spacex-launch-tracker.git
cd spacex-launch-tracker
```

### Step 2: Install PHP Dependencies

```bash
composer install
```

### Step 3: Install Node Dependencies

```bash
npm install
```

### Step 4: Environment Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Generate application key:
```bash
php artisan key:generate
```

3. Configure your database in `.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=spacex_tracker
DB_USERNAME=root
DB_PASSWORD=your_password
```

### Step 5: Create Database

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE spacex_tracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
exit;
```

### Step 6: Run Migrations

```bash
php artisan migrate
```

### Step 7: Install Laravel Breeze (Authentication)

```bash
composer require laravel/breeze --dev
php artisan breeze:install react
npm install
```

### Step 8: Build Frontend Assets

For development with hot reload:
```bash
npm run dev
```

For production build:
```bash
npm run build
```

### Step 9: Start Development Server

In a separate terminal:
```bash
php artisan serve
```

### Step 10: Access Application

Open your browser and navigate to:
```
http://localhost:8000
```

---

## 📁 Project Structure

```
spacex-launch-tracker/
│
├── app/
│   ├── Http/
│   │   └── Controllers/
│   │       ├── LaunchController.php
│   │       ├── FavoriteController.php
│   │       └── CommentController.php
│   ├── Models/
│   │   ├── User.php
│   │   ├── Favorite.php
│   │   └── Comment.php
│   └── Services/
│       └── SpaceXApiService.php
│
├── database/
│   └── migrations/
│       ├── xxxx_create_users_table.php
│       ├── xxxx_create_favorites_table.php
│       └── xxxx_create_comments_table.php
│
├── resources/
│   ├── js/
│   │   ├── Components/
│   │   │   ├── CountdownTimer.jsx
│   │   │   ├── LaunchCard.jsx
│   │   │   └── TrackButton.jsx
│   │   ├── Layouts/
│   │   │   └── AppLayout.jsx
│   │   ├── Pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Launches/
│   │   │   │   ├── Upcoming.jsx
│   │   │   │   ├── Past.jsx
│   │   │   │   └── Show.jsx
│   │   │   └── MyJourney.jsx
│   │   └── app.jsx
│   └── views/
│       └── app.blade.php
│
├── routes/
│   └── web.php
│
├── .env.example
├── .gitignore
├── composer.json
├── package.json
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## 🔧 Configuration

### Cache Settings

The application caches SpaceX API responses to improve performance:
- **Latest Launch**: 30 minutes
- **Upcoming Launches**: 1 hour
- **Past Launches**: 1 hour
- **Single Launch**: 1 hour

To clear cache:
```bash
php artisan cache:clear
```

### Database Configuration

Default connection uses MySQL. To use PostgreSQL:

1. Update `.env`:
```env
DB_CONNECTION=pgsql
DB_PORT=5432
```

2. Install PostgreSQL PHP extension
3. Run migrations again

---

## 🧪 Testing

### Run Tests

```bash
# Run all tests
php artisan test

# Run specific test
php artisan test --filter LaunchControllerTest
```

### Manual Testing Checklist

- [ ] User can register new account
- [ ] User can login/logout
- [ ] Homepage displays launch statistics
- [ ] Countdown timer works correctly
- [ ] User can view upcoming launches
- [ ] User can view past launches
- [ ] User can track a mission (add to favorites)
- [ ] User can untrack a mission (remove from favorites)
- [ ] User can view "My Journey" page
- [ ] User can post a comment
- [ ] User can edit their own comment
- [ ] User can delete their own comment
- [ ] Responsive design works on mobile
- [ ] Responsive design works on tablet
- [ ] API caching works correctly

---

## 📝 API Documentation

### SpaceX API Endpoints Used

| Endpoint | Purpose | Cache Duration |
|----------|---------|----------------|
| `/launches/latest` | Get most recent launch | 30 minutes |
| `/launches/upcoming` | Get all upcoming launches | 1 hour |
| `/launches/past` | Get historical launches | 1 hour |
| `/launches/{id}` | Get specific launch details | 1 hour |
| `/launches/query` | Search launches | No cache |

### Example API Response

```json
{
  "id": "5eb87cd9ffd86e000604b32a",
  "name": "FalconSat",
  "date_utc": "2006-03-24T22:30:00.000Z",
  "rocket": "5e9d0d95eda69955f709d1eb",
  "success": false,
  "details": "Engine failure at 33 seconds...",
  "links": {
    "patch": {
      "small": "https://images2.imgbox.com/3c/0e/T8iJcSN3_o.png"
    },
    "webcast": "https://www.youtube.com/watch?v=0a_00nJ_Y88"
  }
}
```

---

## 🐛 Common Issues & Solutions

### Issue: "Class SpaceXApiService not found"
**Solution:**
```bash
composer dump-autoload
php artisan config:clear
```

### Issue: Migration errors
**Solution:**
```bash
php artisan migrate:fresh
```

### Issue: Inertia page not rendering
**Solution:**
```bash
npm run build
php artisan config:clear
php artisan route:clear
```

### Issue: 404 on routes
**Solution:**
```bash
php artisan route:cache
```

### Issue: API requests timing out
**Solution:**
- Check internet connection
- Verify SpaceX API is accessible
- Increase timeout in SpaceXApiService.php

---

## 🚀 Deployment Guide

### Production Setup

1. **Update Environment**
```env
APP_ENV=production
APP_DEBUG=false
```

2. **Optimize Application**
```bash
composer install --optimize-autoloader --no-dev
php artisan config:cache
php artisan route:cache
php artisan view:cache
npm run build
```

3. **Set Permissions**
```bash
chmod -R 775 storage bootstrap/cache
```

---

## 📚 Additional Resources

- [Laravel Documentation](https://laravel.com/docs)
- [React Documentation](https://react.dev)
- [Inertia.js Documentation](https://inertiajs.com)
- [SpaceX API Documentation](https://github.com/r-spacex/SpaceX-API/tree/master/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

---

## 🤝 Contributing

### Git Workflow

1. Create feature branch:
```bash
git checkout -b feature/your-feature-name
```

2. Commit changes:
```bash
git add .
git commit -m "feat: add your feature description"
```

3. Push to repository:
```bash
git push origin feature/your-feature-name
```

4. Create Pull Request on GitHub

### Commit Message Format

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Formatting changes
- `refactor:` Code refactoring
- `test:` Adding tests
- `chore:` Maintenance tasks

---

## 📄 License

This project is developed as an academic requirement for IT110 - Web Systems and Technologies.

---

## 👨‍💻 Development Team

- **Backend Lead**: [Member 1 Name]
- **Frontend Lead**: [Member 2 Name]
- **UI/UX Designer**: [Member 3 Name]
- **Project Lead/QA**: [Member 4 Name]

**Institution**: [Your University Name]  
**Course**: IT110 - Web Systems and Technologies  
**Academic Year**: 2024-2025  
**Section**: [Your Section]

---

## 🙏 Acknowledgments

- SpaceX for providing the public API
- Laravel community for excellent documentation
- React and Inertia.js teams for seamless integration
- Our instructor for guidance and support

---

## 📧 Contact

For questions or support, please contact:
- **Email**: [your-team-email@example.com]
- **GitHub**: [https://github.com/your-team/spacex-launch-tracker]

---

**🚀 Happy Space Tracking!**