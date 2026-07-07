function searchCustomer() {
    fetch(`${API_BASE}/customers/${document.getElementById("txtSearchId").value}`)
        .then((response) => {
            if (!response.ok) {
                throw new Error('Customer not found');
            }
            return response.json();
        })
        .then((customer) => {
            document.getElementById("txtId").value = customer.id;
            document.getElementById("txtName").value = customer.name;
            document.getElementById("txtAddress").value = customer.address;
            document.getElementById("txtSalary").value = customer.salary;
        })
        .catch((error) => {
            console.error("Error:", error);
        });
}
