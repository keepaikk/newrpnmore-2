// Admin Dashboard JS — v3 (no inline handlers, event delegation)
console.log('[Admin] Dashboard v3 loaded — event delegation mode');

const API_BASE = '';

/* ─── XSS Protection: escape HTML before innerHTML ─── */
function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showError(msg) {
  console.error('[Admin Error]', msg);
  const banner = document.getElementById('error-banner');
  if (banner) {
    banner.textContent = 'Error: ' + msg;
    banner.style.display = 'block';
    setTimeout(() => { banner.style.display = 'none'; }, 8000);
  }
  alert(msg);
}

let currentTab = 'leads';
let editingId = null;
let editingType = null;
const PAGE_SIZE = 20;
const pageState = { leads: 1, 'blog-posts': 1, 'car-listings': 1, 'property-listings': 1, testimonials: 1, 'hero-images': 1, books: 1, 'site-assets': 1, 'portfolio-projects': 1 };

// Tab switching
function initTabs() {
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      document.getElementById(`tab-${tab}`).classList.add('active');
      currentTab = tab;
      pageState[tab] = 1;
      loadTabData(tab);
    });
  });
}

// Logout
document.getElementById('logout-btn')?.addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  window.location.href = '/admin/login.html';
});

// Attach Add button listeners
document.querySelectorAll('.add-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const type = btn.dataset.type;
    console.log('[Admin] Add button clicked:', type);
    openModal(type);
  });
});

// Modal close button
document.getElementById('modal-close')?.addEventListener('click', closeModal);

// Event delegation for dynamically generated Edit/Delete buttons
// and file upload inputs in tables and modals
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.classList.contains('edit-btn')) {
    const type = btn.dataset.type;
    const id = btn.dataset.id;
    console.log('[Admin] Edit button clicked:', type, id);
    editItem(type, id);
  }

  if (btn.classList.contains('delete-btn')) {
    const type = btn.dataset.type;
    const id = btn.dataset.id;
    console.log('[Admin] Delete button clicked:', type, id);
    deleteItem(type, id);
  }

  if (btn.classList.contains('modal-cancel')) {
    closeModal();
  }
});

// Event delegation for file uploads (onchange is also blocked by CSP)
document.addEventListener('change', (e) => {
  const input = e.target.closest('input[type="file"]');
  if (!input) return;

  if (input.dataset.upload === 'image') {
    handleImageUpload(input);
  }
  if (input.dataset.upload === 'pdf') {
    handlePdfUpload(input);
  }
});

// Load data per tab
async function loadTabData(tab) {
  if (tab === 'leads') return loadLeads();
  if (tab === 'blog-posts') return loadTable('blog-posts', ['title', 'category', 'author', 'date', 'published']);
  if (tab === 'car-listings') return loadTable('car-listings', ['title', 'price', 'currency', 'status', 'featured']);
  if (tab === 'property-listings') return loadTable('property-listings', ['title', 'location', 'price', 'status', 'featured']);
  if (tab === 'testimonials') return loadTable('testimonials', ['name', 'role', 'rating', 'featured']);
  if (tab === 'hero-images') return loadTable('hero-images', ['page', 'imageUrl', 'altText', 'active']);
  if (tab === 'books') return loadTable('books', ['title', 'author', 'category', 'publishedYear', 'featured']);
  if (tab === 'site-assets') return loadTable('site-assets', ['key', 'title', 'imageUrl', 'active']);
  if (tab === 'portfolio-projects') return loadTable('portfolio-projects', ['title', 'status', 'projectUrl']);
}

// Leads
async function loadLeads() {
  const filter = document.getElementById('lead-filter').value;
  const container = document.getElementById('leads-table-container');
  container.innerHTML = '<p>Loading...</p>';

  try {
    const types = filter === 'all' ? ['contact', 'car', 'property', 'ai'] : [filter];
    let rows = [];
    for (const t of types) {
      console.log(`[Admin] Fetching leads: /api/leads/${t}`);
      const res = await fetch(`/api/leads/${t}`, { credentials: 'include' });
      console.log(`[Admin] Leads ${t} response:`, res.status);
      const data = await res.json();
      if (Array.isArray(data)) {
        data.forEach(item => rows.push({ ...item, _type: t }));
      }
    }

    if (!rows.length) {
      container.innerHTML = '<p>No leads found.</p>';
      return;
    }

    const totalPages = Math.ceil(rows.length / PAGE_SIZE);
    const page = Math.min(Math.max(pageState['leads'] || 1, 1), totalPages);
    const start = (page - 1) * PAGE_SIZE;
    const pageRows = rows.slice(start, start + PAGE_SIZE);

    const headers = ['Type', 'Name', 'Details', 'Date'];
    const html = `<table><thead><tr>${headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${pageRows.map(r => {
      const date = r.createdAt ? new Date(r.createdAt).toLocaleString() : '-';
      let details = '';
      if (r._type === 'contact') details = `${escapeHtml(r.email)} · ${escapeHtml(r.service)}`;
      if (r._type === 'car') details = `${escapeHtml(r.carModel)} · ${escapeHtml(r.budget)} ${escapeHtml(r.budgetCurrency || 'USD')}`;
      if (r._type === 'property') details = `${escapeHtml(r.propertyInterest)} · ${escapeHtml(r.timeline)}`;
      if (r._type === 'ai') details = `${escapeHtml(r.businessName)}`;
      return `<tr><td>${escapeHtml(r._type)}</td><td>${escapeHtml(r.name)}</td><td>${details}</td><td>${escapeHtml(date)}</td></tr>`;
    }).join('')}</tbody></table>`;
    container.innerHTML = html;
    renderPagination('leads-table-container', page, totalPages, (newPage) => {
      pageState['leads'] = newPage;
      loadLeads();
    });
  } catch (err) {
    showError(`Error loading leads: ${err.message}`);
    container.innerHTML = `<p class="error-message">Error loading leads: ${escapeHtml(err.message)}</p>`;
  }
}

// Generic table loader
async function loadTable(type, fields) {
  const containerId = `${type.replace(/-/g, '-')}-table-container`;
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '<p>Loading...</p>';
  try {
    console.log(`[Admin] Fetching CMS: /api/cms/${type}`);
    const res = await fetch(`/api/cms/${type}`, { credentials: 'include' });
    console.log(`[Admin] CMS ${type} response:`, res.status);
    if (!res.ok) throw new Error(`Unauthorized or error (${res.status})`);
    const items = await res.json();
    if (!items.length) {
      container.innerHTML = '<p>No items found.</p>';
      return;
    }
    const totalPages = Math.ceil(items.length / PAGE_SIZE);
    const page = Math.min(Math.max(pageState[type] || 1, 1), totalPages);
    const start = (page - 1) * PAGE_SIZE;
    const pageItems = items.slice(start, start + PAGE_SIZE);
    const html = `<table><thead><tr>${fields.map(f => `<th>${escapeHtml(formatHeader(f))}</th>`).join('')}<th>Actions</th></tr></thead><tbody>${pageItems.map(item => `<tr>${fields.map(f => `<td>${formatCell(item, f)}</td>`).join('')}<td class="actions"><button class="btn btn-secondary edit-btn" data-type="${escapeHtml(type)}" data-id="${escapeHtml(item.id)}">Edit</button><button class="btn btn-danger delete-btn" data-type="${escapeHtml(type)}" data-id="${escapeHtml(item.id)}">Delete</button></td></tr>`).join('')}</tbody></table>`;
    container.innerHTML = html;
    renderPagination(containerId, page, totalPages, (newPage) => {
      pageState[type] = newPage;
      loadTabData(type);
    });
  } catch (err) {
    showError(`Error loading ${type}: ${err.message}`);
    container.innerHTML = `<p class="error-message">Error loading ${escapeHtml(type)}: ${escapeHtml(err.message)}</p>`;
  }
}

function formatHeader(key) {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
}

function formatCell(item, key) {
  const val = item[key];
  if (key === 'published' || key === 'featured') return val ? 'Yes' : 'No';
  if (key === 'status') return `<span class="badge badge-${escapeHtml(val)}">${escapeHtml(val)}</span>`;
  if (key === 'content') return escapeHtml((val || '').substring(0, 60)) + '...';
  return escapeHtml(val || '-');
}

function renderPagination(containerId, currentPage, totalPages, onPageChange) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const existing = container.querySelector('.pagination-bar');
  if (existing) existing.remove();
  if (totalPages <= 1) return;
  const bar = document.createElement('div');
  bar.className = 'pagination-bar';
  bar.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:1rem;margin-top:1.5rem;';
  bar.innerHTML = `
    <button class="btn btn-secondary" ${currentPage <= 1 ? 'disabled' : ''}>← Prev</button>
    <span style="color:var(--text-muted);">Page ${currentPage} of ${totalPages}</span>
    <button class="btn btn-secondary" ${currentPage >= totalPages ? 'disabled' : ''}>Next →</button>
  `;
  const [prevBtn, nextBtn] = bar.querySelectorAll('button');
  prevBtn.addEventListener('click', () => onPageChange(currentPage - 1));
  nextBtn.addEventListener('click', () => onPageChange(currentPage + 1));
  container.appendChild(bar);
}

// Modal
function openModal(type, id = null) {
  editingId = id;
  editingType = type;
  const modal = document.getElementById('modal');
  const title = document.getElementById('modal-title');
  const form = document.getElementById('modal-form');
  modal.classList.add('active');
  title.textContent = id ? 'Edit' : 'Create';
  form.innerHTML = buildFormFields(type, id);
  form.onsubmit = handleFormSubmit;
  if (type === 'portfolio-project') {
    renderAssetPicker();
  }
}

function closeModal() {
  document.getElementById('modal').classList.remove('active');
  editingId = null;
  editingType = null;
}

function buildFormFields(type, id) {
  const fieldsMap = {
    'blog-post': [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'text', required: true },
      { name: 'author', label: 'Author', type: 'text', required: true },
      { name: 'date', label: 'Date', type: 'text', required: true },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea' },
      { name: 'content', label: 'Content', type: 'textarea' },
      { name: 'imageUrl', label: 'Image URL', type: 'text' },
      { name: 'published', label: 'Published', type: 'select', options: ['true', 'false'] },
    ],
    'car-listing': [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'imageUrl', label: 'Image URL', type: 'text' },
      { name: 'year', label: 'Year', type: 'text' },
      { name: 'engine', label: 'Engine', type: 'text', required: true },
      { name: 'mileage', label: 'Mileage', type: 'text', required: true },
      { name: 'specs', label: 'Specs', type: 'text', required: true },
      { name: 'price', label: 'Price', type: 'text', required: true },
      { name: 'currency', label: 'Currency', type: 'select', options: ['USD', 'GHS'] },
      { name: 'priceNote', label: 'Price Note', type: 'text' },
      { name: 'shipping', label: 'Shipping', type: 'text', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['preorder', 'sold', 'closed'] },
      { name: 'featured', label: 'Featured', type: 'select', options: ['true', 'false'] },
    ],
    'property-listing': [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'imageUrl', label: 'Image URL', type: 'text' },
      { name: 'location', label: 'Location', type: 'text', required: true },
      { name: 'size', label: 'Size', type: 'text', required: true },
      { name: 'roi', label: 'ROI', type: 'text', required: true },
      { name: 'price', label: 'Price', type: 'text', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['available', 'sold', 'pending'] },
      { name: 'featured', label: 'Featured', type: 'select', options: ['true', 'false'] },
      { name: 'badge', label: 'Badge', type: 'text' },
    ],
    'testimonial': [
      { name: 'name', label: 'Project / Client Name', type: 'text', required: true },
      { name: 'role', label: 'Category / Type', type: 'text', required: true },
      { name: 'text', label: 'Description', type: 'textarea', required: true },
      { name: 'projectUrl', label: 'Project Link', type: 'text' },
      { name: 'rating', label: 'Rating', type: 'select', options: ['1', '2', '3', '4', '5'] },
      { name: 'featured', label: 'Featured', type: 'select', options: ['true', 'false'] },
    ],
    'hero-image': [
      { name: 'page', label: 'Page (e.g. index, cars, real-estate)', type: 'text', required: true },
      { name: 'imageUrl', label: 'Image URL', type: 'text', required: true },
      { name: 'altText', label: 'Alt Text', type: 'text' },
      { name: 'active', label: 'Active', type: 'select', options: ['true', 'false'] },
    ],
    'book': [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'author', label: 'Author', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'coverImageUrl', label: 'Cover Image', type: 'text' },
      { name: 'pdfUrl', label: 'PDF File', type: 'text' },
      { name: 'gumroadUrl', label: 'Gumroad Store URL', type: 'text' },
      { name: 'publishedYear', label: 'Published Year', type: 'text' },
      { name: 'category', label: 'Category', type: 'text' },
      { name: 'price', label: 'Price', type: 'text' },
      { name: 'featured', label: 'Featured', type: 'select', options: ['true', 'false'] },
    ],
    'site-asset': [
      { name: 'key', label: 'Key (e.g. eunice-photo, founder-photo)', type: 'text', required: true },
      { name: 'title', label: 'Title', type: 'text' },
      { name: 'imageUrl', label: 'Image URL', type: 'text', required: true },
      { name: 'altText', label: 'Alt Text', type: 'text' },
      { name: 'caption', label: 'Caption', type: 'text' },
      { name: 'active', label: 'Active', type: 'select', options: ['true', 'false'] },
    ],
    'portfolio-project': [
      { name: 'title', label: 'Project Title', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'imageUrl', label: 'Project Image', type: 'asset-picker', required: true },
      { name: 'tags', label: 'Tags (comma-separated)', type: 'text' },
      { name: 'projectUrl', label: 'Live Project URL', type: 'text' },
      { name: 'status', label: 'Status', type: 'select', options: ['live', 'coming-soon', 'archived'] },
    ],
  };

  const fields = fieldsMap[type] || [];
  return fields.map(f => {
    const safeLabel = escapeHtml(f.label);
    const safeName = escapeHtml(f.name);
    if (f.type === 'asset-picker') {
      return `<div class="form-group" data-asset-picker>
        <label>${safeLabel}</label>
        <input type="text" name="${safeName}" ${f.required ? 'required' : ''} readonly style="background:#f9f9f9">
        <div class="asset-picker">
          <span class="asset-picker-label">Select an existing image or upload new:</span>
          <div class="asset-grid" id="asset-grid">Loading assets…</div>
          <label class="asset-upload-btn">
            <span style="cursor:pointer;">+ Upload New Image</span>
            <input type="file" accept="image/*" data-upload="image" data-create-asset="true" style="display:none">
          </label>
          <p class="asset-picker-info">Uploaded images automatically appear in Site Assets too.</p>
        </div>
        <img class="image-preview" style="display:none;margin-top:8px;max-width:200px;max-height:120px;border-radius:4px">
      </div>`;
    }
    if (f.name === 'imageUrl' || f.name === 'coverImageUrl') {
      return `<div class="form-group">
        <label>${safeLabel}</label>
        <input type="text" name="${safeName}" ${f.required ? 'required' : ''}>
        <input type="file" accept="image/*" data-upload="image" style="margin-top:6px">
        <img class="image-preview" style="display:none;margin-top:8px;max-width:200px;max-height:120px;border-radius:4px">
      </div>`;
    }
    if (f.name === 'pdfUrl') {
      return `<div class="form-group">
        <label>${safeLabel}</label>
        <input type="text" name="${safeName}" ${f.required ? 'required' : ''}>
        <input type="file" accept=".pdf,application/pdf" data-upload="pdf" style="margin-top:6px">
        <a class="pdf-link" style="display:none;margin-top:8px;color:var(--accent)" target="_blank">View PDF</a>
      </div>`;
    }
    if (f.type === 'textarea') return `<div class="form-group"><label>${safeLabel}</label><textarea name="${safeName}"></textarea></div>`;
    if (f.type === 'select') return `<div class="form-group"><label>${safeLabel}</label><select name="${safeName}">${f.options.map(o => `<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`).join('')}</select></div>`;
    return `<div class="form-group"><label>${safeLabel}</label><input type="${escapeHtml(f.type)}" name="${safeName}" ${f.required ? 'required' : ''}></div>`;
  }).join('') + '<div class="modal-actions"><button type="button" class="btn btn-secondary modal-cancel">Cancel</button><button type="submit" class="btn btn-primary">Save</button></div>';
}

/* ─── Render asset picker thumbnails inside modal ─── */
async function renderAssetPicker() {
  const grid = document.getElementById('asset-grid');
  if (!grid) return;
  try {
    const res = await fetch('/api/cms/site-assets', { credentials: 'include' });
    if (!res.ok) { grid.innerHTML = '<p style="color:var(--muted);font-size:0.8rem">Could not load assets.</p>'; return; }
    const assets = await res.json();
    if (!assets.length) {
      grid.innerHTML = '<p style="color:var(--muted);font-size:0.8rem">No assets yet. Upload one below.</p>';
      return;
    }
    grid.innerHTML = assets.filter(a => a.active !== false && a.imageUrl).map(a => `
      <img src="${escapeHtml(a.imageUrl)}" alt="${escapeHtml(a.title || a.key)}" class="asset-thumb" data-asset-url="${escapeHtml(a.imageUrl)}" title="${escapeHtml(a.title || a.key)}">
    `).join('');

    // Attach click handler via delegation on the grid
    grid.querySelectorAll('.asset-thumb').forEach(img => {
      img.addEventListener('click', () => {
        grid.querySelectorAll('.asset-thumb').forEach(i => i.classList.remove('selected'));
        img.classList.add('selected');
        const url = img.dataset.assetUrl;
        const input = document.querySelector('#modal-form [name="imageUrl"]');
        const preview = document.querySelector('#modal-form .image-preview');
        if (input) input.value = url;
        if (preview) { preview.src = url; preview.style.display = 'block'; }
      });
    });
  } catch (e) {
    grid.innerHTML = '<p style="color:var(--muted);font-size:0.8rem">Error loading assets.</p>';
  }
}

async function handleImageUpload(input) {
  const file = input.files[0];
  if (!file) return;
  const formGroup = input.closest('.form-group');
  const urlInput = formGroup.querySelector('input[type="text"]');
  const preview = formGroup.querySelector('.image-preview');
  const createAsset = input.dataset.createAsset === 'true';

  // Show local preview immediately
  preview.src = URL.createObjectURL(file);
  preview.style.display = 'block';

  // Upload to server
  const formData = new FormData();
  formData.append('file', file);
  try {
    const res = await fetch('/api/upload', { method: 'POST', body: formData, credentials: 'include' });
    if (!res.ok) throw new Error(`Upload failed (${res.status})`);
    const data = await res.json();
    urlInput.value = data.url;
    preview.src = data.url; // switch to server URL

    // If this upload is from Our Works, also create a Site Asset entry
    if (createAsset) {
      const assetKey = 'upload-' + Date.now();
      const assetRes = await fetch('/api/cms/site-assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          key: assetKey,
          title: file.name,
          imageUrl: data.url,
          altText: file.name,
          active: true,
        }),
      });
      if (assetRes.ok) {
        // Refresh asset picker so the new image appears
        renderAssetPicker();
      }
    }
  } catch (err) {
    showError('Image upload failed: ' + err.message);
    preview.style.display = 'none';
  }
}

async function handlePdfUpload(input) {
  const file = input.files[0];
  if (!file) return;
  const formGroup = input.closest('.form-group');
  const urlInput = formGroup.querySelector('input[type="text"]');
  const link = formGroup.querySelector('.pdf-link');

  // Upload to server
  const formData = new FormData();
  formData.append('file', file);
  try {
    const res = await fetch('/api/upload-pdf', { method: 'POST', body: formData, credentials: 'include' });
    if (!res.ok) throw new Error(`Upload failed (${res.status})`);
    const data = await res.json();
    urlInput.value = data.url;
    link.href = data.url;
    link.style.display = 'inline-block';
    link.textContent = 'PDF uploaded — ' + file.name;
  } catch (err) {
    showError('PDF upload failed: ' + err.message);
    if (link) link.style.display = 'none';
  }
}

async function handleFormSubmit(e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  const payload = {};
  formData.forEach((val, key) => {
    if (val === 'true') payload[key] = true;
    else if (val === 'false') payload[key] = false;
    else payload[key] = val;
  });

  const url = editingId ? `/api/cms/${editingType}s/${editingId}` : `/api/cms/${editingType}s`;
  const method = editingId ? 'PUT' : 'POST';

  try {
    console.log('[Admin] Saving to:', url, 'method:', method, 'payload:', payload);
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    console.log('[Admin] Save response:', res.status);
    if (!res.ok) {
      let msg = `Save failed (${res.status})`;
      try { const body = await res.json(); if (body.error) msg += ': ' + body.error; } catch (_) {}
      throw new Error(msg);
    }
    closeModal();
    loadTabData(currentTab);
  } catch (err) {
    showError(err.message);
  }
}

async function editItem(type, id) {
  try {
    console.log('[Admin] Editing:', type, id);
    const res = await fetch(`/api/cms/${type}/${id}`, { credentials: 'include' });
    console.log('[Admin] Edit fetch response:', res.status);
    if (!res.ok) throw new Error(`Not found (${res.status})`);
    const item = await res.json();
    openModal(type.replace(/s$/, '').replace(/-listings$/, '-listing'), id);
    // Populate form after modal opens
    setTimeout(() => {
      Object.entries(item).forEach(([key, val]) => {
        const input = document.querySelector(`#modal-form [name="${key}"]`);
        if (input) input.value = val;
        // Update image preview if imageUrl/coverImageUrl exists
        if ((key === 'imageUrl' || key === 'coverImageUrl') && val) {
          const preview = input?.closest('.form-group')?.querySelector('.image-preview');
          if (preview) {
            preview.src = val;
            preview.style.display = 'block';
          }
        }
        // Update PDF link if pdfUrl exists
        if (key === 'pdfUrl' && val) {
          const link = input?.closest('.form-group')?.querySelector('.pdf-link');
          if (link) {
            link.href = val;
            link.style.display = 'inline-block';
            link.textContent = 'View uploaded PDF';
          }
        }
      });
      // If editing a portfolio project, highlight the selected asset in the picker
      if (type === 'portfolio-projects' && item.imageUrl) {
        const grid = document.getElementById('asset-grid');
        if (grid) {
          grid.querySelectorAll('.asset-thumb').forEach(img => {
            if (img.dataset.assetUrl === item.imageUrl) {
              img.classList.add('selected');
            }
          });
        }
      }
    }, 100);
  } catch (err) {
    showError(err.message);
  }
}

async function deleteItem(type, id) {
  if (!confirm('Are you sure you want to delete this item?')) return;
  try {
    console.log('[Admin] Deleting:', type, id);
    const res = await fetch(`/api/cms/${type}/${id}`, { method: 'DELETE', credentials: 'include' });
    console.log('[Admin] Delete response:', res.status);
    if (!res.ok) throw new Error(`Delete failed (${res.status})`);
    loadTabData(currentTab);
  } catch (err) {
    showError(err.message);
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  loadTabData('leads');
  document.getElementById('lead-filter')?.addEventListener('change', loadLeads);
});
