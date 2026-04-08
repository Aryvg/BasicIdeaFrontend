// Removed invalid import of jsonwebtoken for browser
import { loadProducts } from './getRequest.js';
import { logout } from './logout.js';
import { uploadEmployee } from './postRequest.js';
import { deleteEmployee } from './deleteRequest.js';

// Ensure the user is authenticated before showing this page.
// Try to refresh the session; if it fails, redirect to the main login/signup page.
// However, if the user is just doing a browser reload, we want to suppress the redirect so they can see changes without being kicked back to login.
function isReloadNavigation() {
	try {
		const navEntries = performance.getEntriesByType && performance.getEntriesByType('navigation');
		const nav = Array.isArray(navEntries) && navEntries[0];
		if (nav && nav.type) return nav.type === 'reload';
		// Fallback for older browsers
		// performance.navigation.type === 1 indicates reload
		// eslint-disable-next-line no-undef
		return (performance.navigation && performance.navigation.type) === 1;
	} catch (e) {
		return false;
	}
}


async function ensureAuthAndLoad() {
	try {
		const r = await fetch('https://basicidea-d22a.onrender.com/refresh', { credentials: 'include' });
		if (!r.ok) {
			// Not authenticated — only redirect when this is NOT a browser reload.
			if (!isReloadNavigation()) {
				window.location.href = '../html.html';
				return;
			} else {
				// Suppress redirect on refresh so the user stays on this page to see changes.
				console.warn('Auth missing, but suppressing redirect because this is a reload.');
			}
		}
		// Always load products/files below wf-card after refresh
		await loadProducts();
	} catch (e) {
		console.error('Auth check failed', e);
		if (!isReloadNavigation()) {
			window.location.href = '../html.html';
		} else {
			console.warn('Auth check failed during reload; suppressing redirect.');
			await loadProducts();
		}
	}
}

ensureAuthAndLoad();
// Attach logout button handler on page load
logout();
//post handler
function getAllComments() {
	const commentDivs = document.querySelectorAll('#wfCommentsContainer .wf-comment');
	return Array.from(commentDivs).map(div => div.textContent);
}

// document.getElementById('upload-btn').addEventListener('click', () => {
//     uploadEmployee(getAllComments);
// });
// //delete handler
// // Listen for clicks on delete buttons
// document.addEventListener('click', (e) => {
//     if (e.target.classList.contains('delete')) {
//         const id = e.target.dataset.id;
//         deleteEmployee(id); // Call the async function
//     }
// });

document.getElementById('upload-btn').addEventListener('click', () => {
	uploadEmployee(getAllComments);
});

// Listen for clicks on delete and edit buttons
document.addEventListener('click', (e) => {
	// DELETE
	if (e.target.classList.contains('delete')) {
		const id = e.target.dataset.id;
		deleteEmployee(id);
		return;
	}

	// EDIT
	if (e.target.classList.contains('edit')) {
		const id = e.target.dataset.id;
		const card = document.getElementById(id);
		//card is the employee card we want to edit, we will replace its content with an edit form. We will prefill the form with existing values and allow the user to change them. On form submit, we will send a PUT request to update the employee. We will also add a cancel button to revert back to the original view without saving changes.
		if (!card) return;

		// Extract current values
		const firstname = card.querySelector('.firstname')?.textContent || '';
		const lastname = card.querySelector('.secondname')?.textContent || '';
		const job = card.querySelector('.job')?.textContent || '';
		const comments = Array.from(card.querySelectorAll('.ta')).map(div => div.textContent);

		// Show edit form with file inputs
		card.innerHTML = `
			<form class="edit-form">
				<label>First Name: <input type="text" name="firstname" value="${firstname}" required></label><br>
				<label>Last Name: <input type="text" name="lastname" value="${lastname}" required></label><br>
				<label>Job: <input type="text" name="job" value="${job}" required></label><br>
				<label>Comments:</label><br>
				<textarea name="comments" rows="3">${comments.join('\n')}</textarea><br>
				<label>New Image: <input type="file" name="image" accept="image/*"></label><br>
				<label>New Video: <input type="file" name="video" accept="video/*"></label><br>
				<button type="submit">Save</button>
				<button type="button" class="cancel-edit">Cancel</button>
			</form>
		`;

		// Add submit handler for file upload
		card.querySelector('.edit-form').addEventListener('submit', async (ev) => {
			//edit-form is the form we just created inside the card. On submit, we will gather the form data and send a PUT request to update the employee. We will also handle file uploads if new files are selected.
			//card.querySelector('.edit-form').addEventListener('submit', async (ev) => { finds the button that has its type as submit which in this case is save. so when save is clicked, the below ones happen.

			ev.preventDefault();
			const form = ev.target;


			//form contains the input fields for firstname, lastname, job, comments, and file uploads. 

			//formData contains the data we will send in the PUT request. We append the form values to it, including handling comments as a JSON string and checking if new files were selected for image and video.
            
			//formData.append('firstname', form.firstname.value); has a job of adding the updated first name to the formData object that will be sent in the PUT request. We do this for each field we want to update, ensuring that the server receives all the necessary information to update the employee record correctly.

			const formData = new FormData();
			formData.append('firstname', form.firstname.value);
			formData.append('lastname', form.lastname.value);
			formData.append('job', form.job.value);
			formData.append('comments', JSON.stringify(form.comments.value.split('\n')));
			if (form.image.files[0]) formData.append('image', form.image.files[0]);
			if (form.video.files[0]) formData.append('video', form.video.files[0]);
			const token = localStorage.getItem('accessToken');
			try {
				const response = await fetch(`https://basicidea-d22a.onrender.com/employees/${id}`, {
					method: 'PUT',
					headers: { 'Authorization': 'Bearer ' + token },
					body: formData
				});
				if (!response.ok) {
					alert('Failed to update employee');
					return;
				}
				alert('Employee updated!');
				await loadProducts();
			} catch (err) {
				alert('Error updating employee');
			}
		});

		// Cancel button handler
		card.querySelector('.cancel-edit').addEventListener('click', () => {
			loadProducts();
		});
	}
});


/*
document.addEventListener('click', (e) => {
		// DELETE
		if (e.target.classList.contains('delete')) {
				const id = e.target.dataset.id;
				deleteEmployee(id);
				return;
		}
		// EDIT
		if (e.target.classList.contains('edit')) {
				const id = e.target.dataset.id;
				const card = document.getElementById(id);
				//card is the employee card we want to edit, we will replace its content with an edit form. We will prefill the form with existing values and allow the user to change them. On form submit, we will send a PUT request to update the employee. We will also add a cancel button to revert back to the original view without saving changes.
				if (!card) return;
				// Extract current values
				const firstname = card.querySelector('.firstname')?.textContent || '';
				const lastname = card.querySelector('.secondname')?.textContent || '';
				const job = card.querySelector('.job')?.textContent || '';
				const comments = Array.from(card.querySelectorAll('.ta')).map(div => div.textContent);
				// Show edit form (replace card content)
				card.innerHTML = `
					<form class="edit-form">
						<label>First Name: <input type="text" name="firstname" value="${firstname}" required></label><br>
						<label>Last Name: <input type="text" name="lastname" value="${lastname}" required></label><br>
						<label>Job: <input type="text" name="job" value="${job}" required></label><br>
						<label>Comments:</label><br>
						<textarea name="comments" rows="3">${comments.join('\n')}</textarea><br>
						<label>New Image: <input type="file" name="image" accept="image/*"></label><br>
						<label>New Video: <input type="file" name="video" accept="video/*"></label><br>
						<button type="submit">Save</button>
						<button type="button" class="cancel-edit">Cancel</button>
					</form>
				`;
				// Add submit handler
				card.querySelector('.edit-form').addEventListener('submit', async (ev) => {
					//edit-form is the form we just created inside the card. On submit, we will gather the form data and send a PUT request to update the employee. We will also handle file uploads if new files are selected.
					//card.querySelector('.edit-form').addEventListener('submit', async (ev) => { finds the button that has its type as submit which in this case is save. so when save is clicked, the below ones happen.
					ev.preventDefault();
					const form = ev.target;
					//form contains the input fields for firstname, lastname, job, comments, and file uploads. 
					const formData = new FormData();
					//formData contains the data we will send in the PUT request. We append the form values to it, including handling comments as a JSON string and checking if new files were selected for image and video.
					formData.append('firstname', form.firstname.value);
					//formData.append('firstname', form.firstname.value); has a job of adding the updated first name to the formData object that will be sent in the PUT request. We do this for each field we want to update, ensuring that the server receives all the necessary information to update the employee record correctly.
					formData.append('lastname', form.lastname.value);
					formData.append('job', form.job.value);
					formData.append('comments', JSON.stringify(form.comments.value.split('\n')));
					if (form.image.files[0]) formData.append('image', form.image.files[0]);
					if (form.video.files[0]) formData.append('video', form.video.files[0]);
					const token = localStorage.getItem('accessToken');
					try {
						const response = await fetch(`https://basicidea-d22a.onrender.com/employees/${id}`, {
							method: 'PUT',
							headers: { 'Authorization': 'Bearer ' + token },
							body: formData
						});
						if (!response.ok) {
							alert('Failed to update employee');
							return;
						}
						alert('Employee updated!');
						await loadProducts();
					} catch (err) {
						alert('Error updating employee');
					}
				});
				// Cancel button handler
				card.querySelector('.cancel-edit').addEventListener('click', () => {
					loadProducts();
				});
		}
});

*/