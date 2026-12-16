let userStatus = { favorites: [], read: [] };

// 页面加载时获取用户状态
window.onload = async function() {
    await loadUserStatus();
};

async function loadUserStatus() {
    try {
        const response = await fetch('/api/user/status');
        userStatus = await response.json();
        updateAllButtons();
    } catch (error) {
        console.error('加载用户状态失败:', error);
    }
}

function updateAllButtons() {
    // 更新所有收藏按钮
    document.querySelectorAll('.btn-favorite').forEach(btn => {
        const card = btn.closest('.book-card');
        if (card) {
            const title = card.dataset.title;
            const grade = card.dataset.grade;
            const bookKey = `${title}_${grade}`;
            
            if (userStatus.favorites.includes(bookKey)) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        }
    });
    
    // 更新所有已读按钮
    document.querySelectorAll('.btn-read').forEach(btn => {
        const card = btn.closest('.book-card');
        if (card) {
            const title = card.dataset.title;
            const grade = card.dataset.grade;
            const bookKey = `${title}_${grade}`;
            
            if (userStatus.read.includes(bookKey)) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        }
    });
}

async function toggleFavorite(title, grade) {
    const bookKey = `${title}_${grade}`;
    const isFavorite = userStatus.favorites.includes(bookKey);
    
    try {
        if (isFavorite) {
            await fetch('/api/favorites', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, grade })
            });
            userStatus.favorites = userStatus.favorites.filter(k => k !== bookKey);
        } else {
            await fetch('/api/favorites', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, grade })
            });
            userStatus.favorites.push(bookKey);
        }
        updateAllButtons();
    } catch (error) {
        console.error('操作失败:', error);
        alert('操作失败，请重试');
    }
}

async function toggleRead(title, grade) {
    const bookKey = `${title}_${grade}`;
    const isRead = userStatus.read.includes(bookKey);
    
    try {
        if (isRead) {
            await fetch('/api/read', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, grade })
            });
            userStatus.read = userStatus.read.filter(k => k !== bookKey);
        } else {
            await fetch('/api/read', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, grade })
            });
            userStatus.read.push(bookKey);
        }
        updateAllButtons();
    } catch (error) {
        console.error('操作失败:', error);
        alert('操作失败，请重试');
    }
}

function handleSearch(event) {
    if (event.key === 'Enter') {
        searchBooks();
    }
}

async function searchBooks() {
    const query = document.getElementById('searchInput').value.trim();
    const grade = document.getElementById('gradeFilter').value;
    
    try {
        let url = `/api/search?q=${encodeURIComponent(query)}&grade=${encodeURIComponent(grade)}`;
        const response = await fetch(url);
        const books = await response.json();
        
        displaySearchResults(books);
    } catch (error) {
        console.error('搜索失败:', error);
        alert('搜索失败，请重试');
    }
}

function filterByGrade() {
    searchBooks();
}

function displaySearchResults(books) {
    const content = document.getElementById('content');
    
    if (books.length === 0) {
        content.innerHTML = '<div class="grade-section"><h2>未找到相关书籍</h2><p>请尝试其他搜索条件</p></div>';
        return;
    }
    
    let html = '<div class="grade-section">';
    html += `<h2>搜索结果 (${books.length}本)</h2>`;
    html += '<div class="books-grid">';
    
    books.forEach(book => {
        html += createBookCard(book);
    });
    
    html += '</div></div>';
    content.innerHTML = html;
    updateAllButtons();
}

function createBookCard(book) {
    const bookKey = `${book.title}_${book.grade}`;
    const isFavorite = userStatus.favorites.includes(bookKey);
    const isRead = userStatus.read.includes(bookKey);
    
    return `
        <div class="book-card" onclick="viewBookDetail(${book.id})" data-title="${book.title}" data-grade="${book.grade}">
            <div class="book-header">
                <h3>《${book.title}》</h3>
                <div class="book-actions" onclick="event.stopPropagation()">
                    <button class="btn-favorite ${isFavorite ? 'active' : ''}" 
                            onclick="toggleFavorite('${book.title}', '${book.grade}')" 
                            title="收藏">⭐</button>
                    <button class="btn-read ${isRead ? 'active' : ''}" 
                            onclick="toggleRead('${book.title}', '${book.grade}')" 
                            title="标记已读">✓</button>
                </div>
            </div>
            ${book.author ? `<p class="book-author">作者：${book.author}</p>` : ''}
            ${book.category ? `<p class="book-category"><span class="category-tag ${book.category === '必读' ? 'required' : 'extended'}">${book.category}</span></p>` : ''}
            <p class="book-desc">点击查看详情 →</p>
        </div>
    `;
}

function viewBookDetail(bookId) {
    window.location.href = `book.html?id=${bookId}`;
}

async function showAllBooks() {
    try {
        const response = await fetch('/api/books');
        const books = await response.json();
        displaySearchResults(books);
    } catch (error) {
        console.error('加载失败:', error);
    }
}

async function showFavorites() {
    try {
        const response = await fetch('/api/books');
        const allBooks = await response.json();
        
        const favoriteBooks = allBooks.filter(book => {
            const bookKey = `${book.title}_${book.grade}`;
            return userStatus.favorites.includes(bookKey);
        });
        
        const content = document.getElementById('content');
        if (favoriteBooks.length === 0) {
            content.innerHTML = '<div class="grade-section"><h2>我的收藏</h2><p>暂无收藏的书籍</p></div>';
        } else {
            displaySearchResults(favoriteBooks);
        }
    } catch (error) {
        console.error('加载失败:', error);
    }
}

async function showRead() {
    try {
        const response = await fetch('/api/books');
        const allBooks = await response.json();
        
        const readBooks = allBooks.filter(book => {
            const bookKey = `${book.title}_${book.grade}`;
            return userStatus.read.includes(bookKey);
        });
        
        const content = document.getElementById('content');
        if (readBooks.length === 0) {
            content.innerHTML = '<div class="grade-section"><h2>已读书籍</h2><p>暂无已读的书籍</p></div>';
        } else {
            displaySearchResults(readBooks);
        }
    } catch (error) {
        console.error('加载失败:', error);
    }
}
