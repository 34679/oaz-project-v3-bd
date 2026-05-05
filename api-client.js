// ============================================
// Океанский Альянс Защиты (ОАЗ)
// API Client - центральный модуль для работы с API
// Все данные загружаются напрямую с сервера через REST API
// ============================================

// ============================================
// КОНФИГУРАЦИЯ
// ============================================
const API_CONFIG = {
    BASE_URL: window.location.hostname === 'localhost' ? 'http://localhost:5000/api' : '/api',
    TIMEOUT: 10000
};

// ============================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ============================================

/**
 * Выполнение fetch с таймаутом
 */
async function fetchWithTimeout(url, options = {}, timeout = API_CONFIG.TIMEOUT) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(timeoutId);
        return response;
    } catch (error) {
        clearTimeout(timeoutId);
        throw error;
    }
}

/**
 * Парсинг JSON ответа с обработкой ошибок
 */
async function parseResponse(response) {
    if (!response.ok) {
        let errorData = {};
        try {
            errorData = await response.json();
        } catch (e) {
            // ignore
        }
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
    }
    return response.json();
}

// ============================================
// УПРАВЛЕНИЕ СЕССИЕЙ (только currentUser)
// ============================================

function saveSession(user) {
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
        localStorage.removeItem('currentUser');
    }
}

function loadSession() {
    try {
        const data = localStorage.getItem('currentUser');
        return data ? JSON.parse(data) : null;
    } catch (e) {
        return null;
    }
}

// ============================================
// API МЕТОДЫ
// ============================================

const API = {
    // ============================================
    // ПОЛЬЗОВАТЕЛИ
    // ============================================
    
    async getUsers() {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/users`);
        return parseResponse(response);
    },
    
    async getUser(userId) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/users/${userId}`);
        return parseResponse(response);
    },
    
    async createUser(userData) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        return parseResponse(response);
    },
    
    async updateUser(userId, userData) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/users/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        return parseResponse(response);
    },
    
    async login(email, password) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const user = await parseResponse(response);
        saveSession(user);
        return user;
    },
    
    logout() {
        saveSession(null);
    },
    
    getCurrentUser() {
        return loadSession();
    },
    
    // ============================================
    // ПРОЕКТЫ
    // ============================================
    
    async getProjects() {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/projects`);
        return parseResponse(response);
    },
    
    async getProject(projectId) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/projects/${projectId}`);
        return parseResponse(response);
    },
    
    async createProject(projectData) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/projects`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(projectData)
        });
        return parseResponse(response);
    },
    
    async updateProject(projectId, projectData) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/projects/${projectId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(projectData)
        });
        return parseResponse(response);
    },
    
    async deleteProject(projectId) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/projects/${projectId}`, {
            method: 'DELETE'
        });
        return parseResponse(response);
    },
    
    async joinProject(projectId, userId, role = 'volunteer') {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/projects/${projectId}/join`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId, role })
        });
        return parseResponse(response);
    },
    
    async checkParticipation(projectId, userId) {
        const response = await fetchWithTimeout(
            `${API_CONFIG.BASE_URL}/projects/${projectId}/participants/check?user_id=${userId}`
        );
        return parseResponse(response);
    },
    
    async getProjectParticipants(projectId) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/projects/${projectId}/participants`);
        return parseResponse(response);
    },
    
    // ============================================
    // УЧАСТИЯ ПОЛЬЗОВАТЕЛЯ
    // ============================================
    
    async getUserParticipations(userId) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/users/${userId}/participations`);
        return parseResponse(response);
    },
    
    // ============================================
    // НОВОСТИ
    // ============================================
    
    async getNews(category = null) {
        const url = category 
            ? `${API_CONFIG.BASE_URL}/news?category=${category}`
            : `${API_CONFIG.BASE_URL}/news`;
        const response = await fetchWithTimeout(url);
        return parseResponse(response);
    },
    
    async getNewsItem(newsId) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/news/${newsId}`);
        return parseResponse(response);
    },
    
    async createNews(newsData) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/news`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newsData)
        });
        return parseResponse(response);
    },
    
    async updateNews(newsId, newsData) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/news/${newsId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newsData)
        });
        return parseResponse(response);
    },
    
    async deleteNews(newsId) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/news/${newsId}`, {
            method: 'DELETE'
        });
        return parseResponse(response);
    },
    
    // ============================================
    // КОММЕНТАРИИ
    // ============================================
    
    async getComments(newsId) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/news/${newsId}/comments`);
        return parseResponse(response);
    },
    
    async createComment(newsId, userId, content) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/news/${newsId}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId, content })
        });
        return parseResponse(response);
    },
    
    async deleteComment(commentId) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/comments/${commentId}`, {
            method: 'DELETE'
        });
        return parseResponse(response);
    },
    
    // ============================================
    // ДОНАТЫ
    // ============================================
    
    async getUserDonations(userId) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/users/${userId}/donations`);
        return parseResponse(response);
    },
    
    async createDonation(donationData) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/donations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(donationData)
        });
        return parseResponse(response);
    },
    
    // ============================================
    // ВОЛОНТЕРСКИЕ ЧАСЫ
    // ============================================
    
    async getVolunteerHours(userId) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/users/${userId}/volunteer-hours`);
        return parseResponse(response);
    },
    
    async addVolunteerHours(hoursData) {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/volunteer-hours`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(hoursData)
        });
        return parseResponse(response);
    },
    
    // ============================================
    // СТАТИСТИКА
    // ============================================
    
    async getStats() {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/stats`);
        return parseResponse(response);
    },
    
    // ============================================
    // ЗАГРУЗКА ИЗОБРАЖЕНИЙ
    // ============================================
    
    async uploadImage(file) {
        const formData = new FormData();
        formData.append('image', file);
        
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/upload`, {
            method: 'POST',
            body: formData
        });
        return parseResponse(response);
    },
    
    // ============================================
    // ИНИЦИАЛИЗАЦИЯ ДАННЫХ
    // ============================================
    
    async initDefaultData() {
        const response = await fetchWithTimeout(`${API_CONFIG.BASE_URL}/init-default-data`, {
            method: 'POST'
        });
        return parseResponse(response);
    }
};

// ============================================
// ЭКСПОРТ
// ============================================

window.API = API;
window.API_CONFIG = API_CONFIG;
