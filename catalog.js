async function loadCatalog() {
  document.getElementById('app-content').innerHTML = `
    <div class="section-header">
      <span class="section-title">Book catalog</span>
      <button class="btn btn-primary" onclick="openAddBook()"><i class="ti ti-plus"></i> Add book</button>
    </div>
    <div class="filter-bar">
      <input type="text" id="book-search" placeholder="Search by title, author, or ISBN…" oninput="searchBooks()" />
      <select id="book-category" onchange="searchBooks()">
        <option value="">All categories</option>
      </select>
    </div>
    <div id="books-table"><div class="loading">Loading…</div></div>`;
  await loadCategories();
  await searchBooks();
}

async function loadCategories() {
  const cats = await API.get('/books/meta/categories');
  const sel = document.getElementById('book-category');
  cats.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    sel.appendChild(opt);
  });
}

async function searchBooks() {
  const search = document.getElementById('book-search')?.value || '';
  const category = document.getElementById('book-category')?.value || '';
  const books = await API.get(`/books?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`);
  const el = document.getElementById('books-table');
  if (!books.length) { el.innerHTML = UI.empty('No books found'); return; }
  el.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead><tr><th>Title</th><th>Author</th><th>Category</th><th>ISBN</th><th>Available</th><th>Status</th><th></th></tr></thead>
        <tbody>${books.map(b => `
          <tr>
            <td><strong>${b.title}</strong></td>
            <td>${b.author}</td>
            <td>${b.category || '—'}</td>
            <td style="font-size:12px;color:var(--text2)">${b.isbn || '—'}</td>
            <td>${b.available_copies} / ${b.total_copies}</td>
            <td>${b.available_copies > 0 ? UI.badge('Available', 'green') : UI.badge('All on loan', 'red')}</td>
            <td>
              <div class="btn-group">
                <button class="btn btn-sm" onclick="openEditBook(${b.id})"><i class="ti ti-edit"></i></button>
                <button class="btn btn-sm btn-danger" onclick="deleteBook(${b.id}, '${b.title.replace(/'/g, "\\'")}')"><i class="ti ti-trash"></i></button>
              </div>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function bookForm(book = {}) {
  return `
    <div class="form-grid">
      <div class="form-row full"><label>Title *</label><input id="f-title" value="${book.title || ''}" placeholder="Book title" /></div>
      <div class="form-row full"><label>Author *</label><input id="f-author" value="${book.author || ''}" placeholder="Author name" /></div>
      <div class="form-row"><label>ISBN</label><input id="f-isbn" value="${book.isbn || ''}" placeholder="978-…" /></div>
      <div class="form-row"><label>Category</label><input id="f-category" value="${book.category || ''}" placeholder="e.g. Fiction" /></div>
      <div class="form-row"><label>Number of copies</label><input id="f-copies" type="number" value="${book.total_copies || 1}" min="1" /></div>
    </div>
    <div class="form-actions">
      <button class="btn" onclick="UI.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="${book.id ? `submitEditBook(${book.id})` : 'submitAddBook()'}">
        ${book.id ? 'Save changes' : 'Add book'}
      </button>
    </div>`;
}

function openAddBook() { UI.showModal('Add new book', bookForm()); }

async function openEditBook(id) {
  const book = await API.get('/books/' + id);
  UI.showModal('Edit book', bookForm(book));
}

async function submitAddBook() {
  const data = { title: document.getElementById('f-title').value, author: document.getElementById('f-author').value, isbn: document.getElementById('f-isbn').value, category: document.getElementById('f-category').value, total_copies: document.getElementById('f-copies').value };
  try { await API.post('/books', data); UI.toast('Book added!'); UI.closeModal(); await searchBooks(); }
  catch (e) { UI.toast(e.message, 'error'); }
}

async function submitEditBook(id) {
  const data = { title: document.getElementById('f-title').value, author: document.getElementById('f-author').value, isbn: document.getElementById('f-isbn').value, category: document.getElementById('f-category').value, total_copies: document.getElementById('f-copies').value };
  try { await API.put('/books/' + id, data); UI.toast('Book updated!'); UI.closeModal(); await searchBooks(); }
  catch (e) { UI.toast(e.message, 'error'); }
}

async function deleteBook(id, title) {
  if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
  try { await API.delete('/books/' + id); UI.toast('Book deleted'); await searchBooks(); }
  catch (e) { UI.toast(e.message, 'error'); }
}
