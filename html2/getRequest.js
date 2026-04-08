
export async function loadProducts() {
    try {
      // Try to get access token via /refresh (cookies included)
      let token = null;
      try {
        const r = await fetch('https://basicidea-d22a.onrender.com/refresh', { credentials: 'include' });
        if (r.ok) {
          const d = await r.json();
          token = d?.accessToken || null;
          if (token) localStorage.setItem('accessToken', token);
        }
      } catch (e) {
        console.warn('Refresh failed, falling back to local token', e);
      }

      // Fallback to any token already stored
      if (!token) token = localStorage.getItem('accessToken');

      const headers = token ? { 'Authorization': 'Bearer ' + token } : {};

      const response = await fetch('https://basicidea-d22a.onrender.com/employees', { headers });

      if (!response.ok) {
        console.error('Failed to fetch employees:', response.status, response.statusText);
        // optionally show message on page
        document.querySelector('.container').innerHTML = '<p style="color:#a00">Failed to load employees. Check console.</p>';
        return;
      }

      // parse JSON safely
      const products = await response.json();

      if (!Array.isArray(products)) {
        console.warn('Employees response not an array', products);
        document.querySelector('.container').innerHTML = '<p>No employees found.</p>';
        return;
      }

      let container = '';
      products.forEach((product) => {
        container += `
          <div class="product-container" id="${product._id}">
            <div class="firstname">${product.firstname || ''}</div>
            <div class="secondname">${product.lastname || ''}</div>
            <div class="image-container">
              <img src="${product.image}" style="height:40px" alt="Employee Image">
            </div>
            <div class="job">${product.job || ''}</div>
          <div class="good">
              ${product.comments ? Object.values(product.comments).map(c => `<div class="ta">${c}</div>`).join('') : ''}
          </div>
          <div class="video-container">
            ${product.video ? `<video width="320" height="240" controls><source src="${product.video}" type="video/mp4">Your browser does not support the video tag.</video>` : ''}
          </div>
            <button class="delete" data-id="${product._id}">Delete</button>
           <button class="edit" data-id="${product._id}">Edit</button>
          </div>
        `;
      });

      document.querySelector('.container').innerHTML = container;

    } catch (error) {
      console.error('Error fetching products:', error);
      document.querySelector('.container').innerHTML = '<p style="color:#a00">Error loading employees. See console.</p>';
    }
  }