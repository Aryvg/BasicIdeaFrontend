const wfSendBtn = document.getElementById('wfSendComment');
const wfCommentInput = document.getElementById('wfCommentInput');
const wfCommentsContainer = document.getElementById('wfCommentsContainer');
const wfForm = document.getElementById('wfForm');

wfSendBtn.addEventListener('click', () => {
  const text = wfCommentInput.value.trim();
  if (!text) return;

  const comment = document.createElement('div');
  comment.className = 'wf-comment';
  comment.textContent = text;

  wfCommentsContainer.appendChild(comment);
  wfCommentInput.value = '';

  wfCommentsContainer.scrollTop = wfCommentsContainer.scrollHeight;
});

wfForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const firstName = document.getElementById('wfFirstName').value;
  const lastName = document.getElementById('wfLastName').value;
  const image = document.getElementById('wfImage').files[0];
  const file = document.getElementById('wfFile').files[0];

  console.log("First Name:", firstName);
  console.log("Last Name:", lastName);
  console.log("Image:", image);
  console.log("File:", file);

  alert("Form Submitted Successfully!");
});