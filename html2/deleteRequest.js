// Define the async delete function separately
export async function deleteEmployee(id) {
    const token = localStorage.getItem('accessToken');

    try {
        const response = await fetch('https://basicidea-d22a.onrender.com/employees', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({ id })
        });

        if (response.ok) {
            // Remove ONLY this employee card
            const employeeCard = document.getElementById(id);
            if (employeeCard) employeeCard.remove();
        } else {
            alert("Delete failed");
        }
    } catch (error) {
        console.error("Error deleting employee:", error);
        alert("An error occurred while deleting the employee");
    }
}


