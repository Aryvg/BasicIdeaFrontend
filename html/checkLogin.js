// Login handler moved from html.js
const loginBtn = document.querySelector('.login-button');

if (loginBtn) {
  loginBtn.addEventListener('click', async () => {
    const username = document.getElementById('usernamel').value.trim();
    const pwd = document.getElementById('passwordl').value.trim();

    try {
      const res = await fetch('https://basicidea-d22a.onrender.com/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          user: username,
          pwd: pwd
        })
      });

      if (!res.ok) {
        if (res.status === 401) {
          document.querySelector('.notfound').textContent = '❌ Not found — try again';
          document.querySelector('.notfound').style.color = 'red';
          return;
        }
        throw new Error(`${res.status} ${res.statusText}`);
      } else {
        document.querySelector('.notfound').textContent = '';
        window.location.href = 'html2.html';
      }

      return await res.json();

    } catch (err) {
      console.error(err);
    }
  });
}
