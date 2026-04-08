
// Define the async function separately
export async function uploadEmployee(getAllComments) {
    const formData = new FormData();
    const firstNameInput = document.getElementById('wfFirstName');
    const lastNameInput = document.getElementById('wfLastName');
    const jobInput = document.getElementById('job');
    const imageInput = document.getElementById('wfImage');
    const videoInput = document.getElementById('wfFile');

    if (!firstNameInput || !lastNameInput || !jobInput) {
        alert('Missing required form fields.');
        return;
    }

    formData.append('firstname', firstNameInput.value);
    formData.append('lastname', lastNameInput.value);
    formData.append('job', jobInput.value);

    if (imageInput && imageInput.files[0]) formData.append('image', imageInput.files[0]);
    if (videoInput && videoInput.files[0]) formData.append('video', videoInput.files[0]);

    formData.append('comments', JSON.stringify(getAllComments()));

    const token = localStorage.getItem('accessToken');

    try {
        const response = await fetch('https://basicidea-d22a.onrender.com/employees', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + token
            },
            body: formData
        });

        if (!response.ok) {
            let errorMsg = 'Failed to create employee';
            try {
                const errData = await response.json();
                if (errData && errData.message) errorMsg = errData.message;
            } catch {}
            alert(errorMsg);
            return;
        }

        alert('Employee created!');
    } catch (error) {
        console.error('Error uploading employee:', error);
        alert('An error occurred while creating employee: ' + error.message);
    }
}

// Call the function on button click

