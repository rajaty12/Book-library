// Book Library Application
class BookLibrary {
    constructor() {
        this.books = this.loadBooks();
        this.filteredBooks = [...this.books];
        this.currentView = 'grid';
        
        this.initializeElements();
        this.bindEvents();
        this.displayBooks();
        this.updateStatistics();
        this.updateFilters();
    }

    // Initialize DOM elements
    initializeElements() {
        this.addBookForm = document.getElementById('addBookForm');
        this.searchInput = document.getElementById('searchInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.booksContainer = document.getElementById('booksContainer');
        this.emptyState = document.getElementById('emptyState');
        
        // Filter elements
        this.genreFilter = document.getElementById('genreFilter');
        this.ratingFilter = document.getElementById('ratingFilter');
        this.clearFilters = document.getElementById('clearFilters');
        
        // View controls
        this.gridViewBtn = document.getElementById('gridView');
        this.listViewBtn = document.getElementById('listView');
        
        // Statistics elements
        this.totalBooksElement = document.getElementById('totalBooks');
        this.totalAuthorsElement = document.getElementById('totalAuthors');
        this.totalGenresElement = document.getElementById('totalGenres');
        
        // Modal elements
        this.bookModal = document.getElementById('bookModal');
        this.modalBody = document.getElementById('modalBody');
        this.closeModal = document.querySelector('.close-modal');
    }

    // Bind event listeners
    bindEvents() {
        // Form submission
        this.addBookForm.addEventListener('submit', (e) => this.handleAddBook(e));
        
        // Search functionality
        this.searchInput.addEventListener('input', () => this.handleSearch());
        this.searchBtn.addEventListener('click', () => this.handleSearch());
        
        // Filter functionality
        this.genreFilter.addEventListener('change', () => this.applyFilters());
        this.ratingFilter.addEventListener('change', () => this.applyFilters());
        this.clearFilters.addEventListener('click', () => this.clearAllFilters());
        
        // View controls
        this.gridViewBtn.addEventListener('click', () => this.setView('grid'));
        this.listViewBtn.addEventListener('click', () => this.setView('list'));
        
        // Modal controls
        this.closeModal.addEventListener('click', () => this.hideModal());
        this.bookModal.addEventListener('click', (e) => {
            if (e.target === this.bookModal) this.hideModal();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.hideModal();
            if (e.ctrlKey && e.key === 'f') {
                e.preventDefault();
                this.searchInput.focus();
            }
        });
    }

    // Load books from localStorage
    loadBooks() {
        const savedBooks = localStorage.getItem('bookLibrary');
        return savedBooks ? JSON.parse(savedBooks) : [];
    }

    // Save books to localStorage
    saveBooks() {
        localStorage.setItem('bookLibrary', JSON.stringify(this.books));
    }

    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Handle form submission
    handleAddBook(e) {
        e.preventDefault();
        
        const formData = new FormData(this.addBookForm);
        const book = {
            id: this.generateId(),
            title: formData.get('title').trim(),
            author: formData.get('author').trim(),
            genre: formData.get('genre').trim(),
            year: parseInt(formData.get('year')),
            pages: parseInt(formData.get('pages')),
            rating: parseInt(formData.get('rating')),
            description: formData.get('description').trim(),
            dateAdded: new Date().toISOString()
        };

        // Validate required fields
        if (!book.title || !book.author || !book.genre || !book.year || !book.pages || !book.rating) {
            this.showNotification('Please fill in all required fields.', 'error');
            return;
        }

        this.books.unshift(book); // Add to beginning of array
        this.saveBooks();
        this.addBookForm.reset();
        
        this.displayBooks();
        this.updateStatistics();
        this.updateFilters();
        
        this.showNotification(`"${book.title}" has been added to your library!`, 'success');
        
        // Scroll to top to see the new book
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Handle search functionality
    handleSearch() {
        const query = this.searchInput.value.toLowerCase().trim();
        
        if (query === '') {
            this.filteredBooks = [...this.books];
        } else {
            this.filteredBooks = this.books.filter(book => 
                book.title.toLowerCase().includes(query) ||
                book.author.toLowerCase().includes(query) ||
                book.genre.toLowerCase().includes(query) ||
                book.description.toLowerCase().includes(query)
            );
        }
        
        this.applyFilters();
    }

    // Apply filters
    applyFilters() {
        let filtered = [...this.filteredBooks];
        
        // Apply genre filter
        const genreValue = this.genreFilter.value;
        if (genreValue) {
            filtered = filtered.filter(book => book.genre.toLowerCase() === genreValue.toLowerCase());
        }
        
        // Apply rating filter
        const ratingValue = this.ratingFilter.value;
        if (ratingValue) {
            filtered = filtered.filter(book => book.rating === parseInt(ratingValue));
        }
        
        this.displayBooks(filtered);
    }

    // Clear all filters
    clearAllFilters() {
        this.searchInput.value = '';
        this.genreFilter.value = '';
        this.ratingFilter.value = '';
        this.filteredBooks = [...this.books];
        this.displayBooks();
    }

    // Set view mode
    setView(view) {
        this.currentView = view;
        
        // Update button states
        this.gridViewBtn.classList.toggle('active', view === 'grid');
        this.listViewBtn.classList.toggle('active', view === 'list');
        
        // Update container class
        this.booksContainer.className = view === 'grid' ? 'books-grid' : 'books-list';
        
        this.displayBooks();
    }

    // Display books
    displayBooks(booksToShow = this.filteredBooks) {
        if (booksToShow.length === 0) {
            this.booksContainer.style.display = 'none';
            this.emptyState.style.display = 'block';
            return;
        }

        this.booksContainer.style.display = this.currentView === 'grid' ? 'grid' : 'flex';
        this.emptyState.style.display = 'none';

        this.booksContainer.innerHTML = booksToShow.map(book => 
            this.createBookCard(book)
        ).join('');

        // Add event listeners to book cards
        this.bindBookCardEvents();
    }

    // Create book card HTML
    createBookCard(book) {
        const starsHtml = this.generateStars(book.rating);
        const isListView = this.currentView === 'list';
        
        return `
            <div class="book-card ${isListView ? 'list-item' : ''} new-book" data-book-id="${book.id}">
                <div class="book-content">
                    <div class="book-title">${this.escapeHtml(book.title)}</div>
                    <div class="book-author">by ${this.escapeHtml(book.author)}</div>
                    <div class="book-genre">${this.escapeHtml(book.genre)}</div>
                    
                    ${!isListView ? `
                        <div class="book-info">
                            <span class="book-year">${book.year}</span>
                            <span class="book-pages">${book.pages} pages</span>
                        </div>
                        
                        <div class="book-rating">
                            ${starsHtml}
                        </div>
                        
                        ${book.description ? `
                            <div class="book-description">${this.escapeHtml(book.description)}</div>
                        ` : ''}
                    ` : `
                        <div class="book-rating">
                            ${starsHtml}
                        </div>
                    `}
                </div>
                
                <div class="book-actions">
                    <button class="action-btn view-btn-card" onclick="bookLibrary.showBookDetails('${book.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="action-btn delete-btn" onclick="bookLibrary.deleteBook('${book.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
    }

    // Generate stars for rating
    generateStars(rating) {
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            starsHtml += `<i class="fas fa-star star ${i <= rating ? '' : 'empty'}"></i>`;
        }
        return starsHtml;
    }

    // Bind events to book cards
    bindBookCardEvents() {
        // Remove new-book class after animation
        setTimeout(() => {
            document.querySelectorAll('.book-card.new-book').forEach(card => {
                card.classList.remove('new-book');
            });
        }, 500);
    }

    // Show book details in modal
    showBookDetails(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (!book) return;

        const starsHtml = this.generateStars(book.rating);
        
        this.modalBody.innerHTML = `
            <h2 class="modal-book-title">${this.escapeHtml(book.title)}</h2>
            <div class="modal-book-author">by ${this.escapeHtml(book.author)}</div>
            
            <div class="modal-book-details">
                <div class="modal-detail-item">
                    <div class="modal-detail-label">Genre</div>
                    <div class="modal-detail-value">${this.escapeHtml(book.genre)}</div>
                </div>
                <div class="modal-detail-item">
                    <div class="modal-detail-label">Year</div>
                    <div class="modal-detail-value">${book.year}</div>
                </div>
                <div class="modal-detail-item">
                    <div class="modal-detail-label">Pages</div>
                    <div class="modal-detail-value">${book.pages}</div>
                </div>
                <div class="modal-detail-item">
                    <div class="modal-detail-label">Rating</div>
                    <div class="modal-detail-value">
                        <div class="book-rating">${starsHtml}</div>
                    </div>
                </div>
            </div>
            
            ${book.description ? `
                <div class="modal-book-description">
                    <h4>Description:</h4>
                    <p>${this.escapeHtml(book.description)}</p>
                </div>
            ` : ''}
        `;
        
        this.bookModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    // Hide modal
    hideModal() {
        this.bookModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // Delete book
    deleteBook(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (!book) return;

        if (confirm(`Are you sure you want to delete "${book.title}" from your library?`)) {
            this.books = this.books.filter(b => b.id !== bookId);
            this.saveBooks();
            
            this.displayBooks();
            this.updateStatistics();
            this.updateFilters();
            
            this.showNotification(`"${book.title}" has been removed from your library.`, 'info');
        }
    }

    // Update statistics
    updateStatistics() {
        const totalBooks = this.books.length;
        const uniqueAuthors = new Set(this.books.map(book => book.author.toLowerCase())).size;
        const uniqueGenres = new Set(this.books.map(book => book.genre.toLowerCase())).size;

        this.animateCounter(this.totalBooksElement, totalBooks);
        this.animateCounter(this.totalAuthorsElement, uniqueAuthors);
        this.animateCounter(this.totalGenresElement, uniqueGenres);
    }

    // Animate counter
    animateCounter(element, targetValue) {
        const startValue = parseInt(element.textContent) || 0;
        const duration = 1000;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            
            const currentValue = Math.floor(startValue + (targetValue - startValue) * progress);
            element.textContent = currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    // Update filter options
    updateFilters() {
        // Update genre filter
        const genres = [...new Set(this.books.map(book => book.genre))].sort();
        const currentGenreValue = this.genreFilter.value;
        
        this.genreFilter.innerHTML = '<option value="">All Genres</option>';
        genres.forEach(genre => {
            const option = document.createElement('option');
            option.value = genre;
            option.textContent = genre;
            if (genre === currentGenreValue) option.selected = true;
            this.genreFilter.appendChild(option);
        });
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add styles for notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${this.getNotificationColor(type)};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            z-index: 10000;
            transform: translateX(400px);
            transition: transform 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Get notification icon
    getNotificationIcon(type) {
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            info: 'fa-info-circle'
        };
        return icons[type] || icons.info;
    }

    // Get notification color
    getNotificationColor(type) {
        const colors = {
            success: '#48bb78',
            error: '#e53e3e',
            info: '#4299e1'
        };
        return colors[type] || colors.info;
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Initialize with sample data (for demo purposes)
    initializeSampleData() {
        if (this.books.length === 0) {
            const sampleBooks = [
                {
                    id: this.generateId(),
                    title: "To Kill a Mockingbird",
                    author: "Harper Lee",
                    genre: "Fiction",
                    year: 1960,
                    pages: 281,
                    rating: 5,
                    description: "A classic novel about racial injustice and childhood innocence in the American South.",
                    dateAdded: new Date().toISOString()
                },
                {
                    id: this.generateId(),
                    title: "1984",
                    author: "George Orwell",
                    genre: "Dystopian Fiction",
                    year: 1949,
                    pages: 328,
                    rating: 5,
                    description: "A dystopian social science fiction novel about totalitarian control and surveillance.",
                    dateAdded: new Date().toISOString()
                },
                {
                    id: this.generateId(),
                    title: "The Great Gatsby",
                    author: "F. Scott Fitzgerald",
                    genre: "Fiction",
                    year: 1925,
                    pages: 180,
                    rating: 4,
                    description: "A critique of the American Dream set in the Jazz Age.",
                    dateAdded: new Date().toISOString()
                }
            ];

            this.books = sampleBooks;
            this.filteredBooks = [...this.books];
            this.saveBooks();
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.bookLibrary = new BookLibrary();
    
    // Uncomment the line below to add sample data on first visit
    // bookLibrary.initializeSampleData();
});

// Export for potential use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BookLibrary;
}
